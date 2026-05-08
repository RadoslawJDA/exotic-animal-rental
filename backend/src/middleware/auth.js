const jwt = require('jsonwebtoken');

function requireApiKey(req, res, next) {
  const apiKey = req.header('x-api-key');
  if (!apiKey || apiKey !== process.env.API_KEY) {
    return res.status(401).json({ message: 'Nieprawidłowy API key.' });
  }
  next();
}

function requireAuth(req, res, next) {
  const header = req.header('authorization');
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Brak tokenu.' });
  }

  const token = header.slice(7);
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = payload;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Token jest nieważny.' });
  }
}

function requireAdmin(req, res, next) {
  const role = String(req.user?.role || '').toLowerCase();
  const username = String(req.user?.username || '').toLowerCase();
  if (role !== 'admin' && username !== 'admin') {
    return res.status(403).json({ message: 'Tylko admin ma dostęp do tej funkcji.' });
  }
  next();
}

module.exports = {
  requireApiKey,
  requireAuth,
  requireAdmin
};
