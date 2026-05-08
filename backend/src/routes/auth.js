const crypto = require('crypto');
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const { get, run } = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

function normalizeEmail(value) {
  return String(value || '').trim().toLowerCase();
}

function makeToken(user) {
  return jwt.sign(
    { id: user.id, username: user.username, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '8h' }
  );
}

function makeMailer() {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass) {
    return null;
  }

  return nodemailer.createTransport({
    host,
    port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT || 587) === 465,
    auth: { user, pass }
  });
}

router.post('/register', async (req, res) => {
  try {
    const username = String(req.body.username || '').trim();
    const email = normalizeEmail(req.body.email);
    const password = String(req.body.password || '');
    const passwordConfirm = String(req.body.passwordConfirm || req.body.confirmPassword || '');

    if (!username || !email || !password || !passwordConfirm) {
      return res.status(400).json({ message: 'Uzupełnij login, e-mail i hasła.' });
    }

    if (username.length < 3) {
      return res.status(400).json({ message: 'Login musi mieć min. 3 znaki.' });
    }

    if (!email.includes('@')) {
      return res.status(400).json({ message: 'Podaj poprawny e-mail.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Hasło musi mieć min. 6 znaków.' });
    }

    if (password !== passwordConfirm) {
      return res.status(400).json({ message: 'Hasła muszą być takie same.' });
    }

    const exists = await get('SELECT id FROM users WHERE username = ? OR lower(email) = lower(?)', [username, email]);
    if (exists) {
      return res.status(409).json({ message: 'Taki login albo e-mail już istnieje.' });
    }

    const hash = await bcrypt.hash(password, 10);
    const result = await run(
      'INSERT INTO users (username, email, password_hash, role) VALUES (?, ?, ?, ?)',
      [username, email, hash, 'user']
    );

    const user = { id: result.lastID, username, email, role: 'user' };
    const token = makeToken(user);

    res.status(201).json({ token, user });
  } catch (error) {
    res.status(500).json({ message: 'Błąd rejestracji.', error: error.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const identifier = String(req.body.identifier || req.body.username || req.body.email || '').trim();
    const password = String(req.body.password || '');

    if (!identifier || !password) {
      return res.status(400).json({ message: 'Podaj login lub e-mail i hasło.' });
    }

    const user = await get(
      'SELECT * FROM users WHERE username = ? OR lower(email) = lower(?)',
      [identifier, identifier]
    );
    if (!user) {
      return res.status(401).json({ message: 'Błędny login lub hasło.' });
    }

    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) {
      return res.status(401).json({ message: 'Błędny login lub hasło.' });
    }

    const token = makeToken(user);

    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Błąd logowania.', error: error.message });
  }
});

async function oauthLogin(provider, req, res) {
  try {
    const username = `${provider}_demo`;
    const email = `${provider}_demo@oauth.local`;
    const displayName = provider === 'google' ? 'Google User' : 'Facebook User';

    let user = await get('SELECT * FROM users WHERE username = ?', [username]);

    if (!user) {
      const hash = await bcrypt.hash(`${provider}-oauth-demo`, 10);
      const result = await run(
        'INSERT INTO users (username, email, password_hash, role) VALUES (?, ?, ?, ?)',
        [username, email, hash, 'user']
      );
      user = { id: result.lastID, username, email, role: 'user' };
    }

    const token = makeToken(user);

    res.json({
      token,
      user: {
        id: user.id,
        username: displayName,
        email: user.email,
        role: 'user'
      },
      provider
    });
  } catch (error) {
    res.status(500).json({ message: `Błąd logowania przez ${provider}.`, error: error.message });
  }
}

router.post('/oauth/google', (req, res) => oauthLogin('google', req, res));
router.post('/oauth/facebook', (req, res) => oauthLogin('facebook', req, res));

router.post('/forgot-password', async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email);
    if (!email) {
      return res.status(400).json({ message: 'Podaj e-mail.' });
    }

    const user = await get('SELECT * FROM users WHERE lower(email) = lower(?)', [email]);
    if (!user) {
      return res.json({
        message: 'Jeśli konto istnieje, wysłaliśmy link resetujący hasło.'
      });
    }

    const token = crypto.randomBytes(24).toString('hex');
    const expires = Date.now() + 60 * 60 * 1000;
    await run('UPDATE users SET password_reset_token = ?, password_reset_expires = ? WHERE id = ?', [token, expires, user.id]);

    const publicUrl = String(process.env.APP_PUBLIC_URL || 'http://localhost:5173').replace(/\/$/, '');
    const resetLink = `${publicUrl}/reset-password?token=${token}`;
    const transporter = makeMailer();

    let emailSent = false;
    if (transporter) {
      await transporter.sendMail({
        from: process.env.SMTP_FROM || 'no-reply@exotica-rent.pl',
        to: user.email,
        subject: 'Reset hasła do wypożyczalni zwierząt',
        html: `
          <p>Cześć ${user.username},</p>
          <p>Otwórz link, aby ustawić nowe hasło:</p>
          <p><a href="${resetLink}">${resetLink}</a></p>
          <p>Link wygasa po 1 godzinie.</p>
        `
      });
      emailSent = true;
    }

    res.json({
      message: 'Jeśli konto istnieje, wysłaliśmy link resetujący hasło.',
      demoLink: emailSent ? null : resetLink
    });
  } catch (error) {
    res.status(500).json({ message: 'Nie udało się wysłać linku resetującego.', error: error.message });
  }
});

router.post('/reset-password', async (req, res) => {
  try {
    const token = String(req.body.token || '').trim();
    const password = String(req.body.password || '');
    const passwordConfirm = String(req.body.passwordConfirm || req.body.confirmPassword || '');

    if (!token || !password || !passwordConfirm) {
      return res.status(400).json({ message: 'Uzupełnij token i nowe hasła.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Hasło musi mieć min. 6 znaków.' });
    }

    if (password !== passwordConfirm) {
      return res.status(400).json({ message: 'Hasła muszą być takie same.' });
    }

    const user = await get(
      'SELECT * FROM users WHERE password_reset_token = ? AND password_reset_expires > ?',
      [token, Date.now()]
    );

    if (!user) {
      return res.status(400).json({ message: 'Link resetujący jest nieważny albo wygasł.' });
    }

    const hash = await bcrypt.hash(password, 10);
    await run(
      'UPDATE users SET password_hash = ?, password_reset_token = NULL, password_reset_expires = NULL WHERE id = ?',
      [hash, user.id]
    );

    res.json({ message: 'Hasło zostało zmienione.' });
  } catch (error) {
    res.status(500).json({ message: 'Nie udało się zresetować hasła.', error: error.message });
  }
});

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: req.user });
});

module.exports = router;
