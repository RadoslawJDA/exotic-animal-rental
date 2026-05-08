const express = require('express');
const { all, get, run } = require('../db');
const { requireAdmin, requireAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const search = String(req.query.search || '').trim().toLowerCase();
    const params = [];
    let where = '';

    if (search) {
      where = `WHERE LOWER(name) LIKE ? OR LOWER(species) LIKE ? OR LOWER(origin) LIKE ? OR LOWER(description) LIKE ?`;
      const like = `%${search}%`;
      params.push(like, like, like, like);
    }

    const rows = await all(
      `
      SELECT
        id,
        name,
        daily_price,
        image_data,
        available
      FROM animals
      ${where}
      ORDER BY available DESC, name ASC, id DESC
      `,
      params
    );

    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Nie udało się pobrać zwierząt.', error: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const animal = await get('SELECT * FROM animals WHERE id = ?', [req.params.id]);
    if (!animal) {
      return res.status(404).json({ message: 'Nie znaleziono zwierzęcia.' });
    }
    res.json(animal);
  } catch (error) {
    res.status(500).json({ message: 'Błąd pobierania szczegółów.', error: error.message });
  }
});

router.post('/', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { name, species, origin, description, daily_price, available, image_data } = req.body;

    if (!name || !species || !origin || !description || daily_price === undefined) {
      return res.status(400).json({ message: 'Uzupełnij wszystkie pola.' });
    }

    const result = await run(
      `INSERT INTO animals (name, species, origin, description, daily_price, available, image_data)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        name,
        species,
        origin,
        description,
        Number(daily_price),
        available ? 1 : 0,
        image_data || null
      ]
    );

    const created = await get('SELECT * FROM animals WHERE id = ?', [result.lastID]);
    res.status(201).json(created);
  } catch (error) {
    res.status(500).json({ message: 'Nie udało się dodać zwierzęcia.', error: error.message });
  }
});

router.put('/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const current = await get('SELECT * FROM animals WHERE id = ?', [req.params.id]);
    if (!current) {
      return res.status(404).json({ message: 'Nie znaleziono zwierzęcia.' });
    }

    const hasImageData = Object.prototype.hasOwnProperty.call(req.body, 'image_data');
    const hasAvailable = Object.prototype.hasOwnProperty.call(req.body, 'available');

    const {
      name = current.name,
      species = current.species,
      origin = current.origin,
      description = current.description,
      daily_price = current.daily_price,
      image_data = current.image_data
    } = req.body;

    const nextImageData = hasImageData ? image_data : current.image_data;
    const nextAvailable = hasAvailable ? req.body.available : current.available;

    await run(
      `UPDATE animals
       SET name = ?, species = ?, origin = ?, description = ?, daily_price = ?, available = ?, image_data = ?
       WHERE id = ?`,
      [name, species, origin, description, Number(daily_price), nextAvailable ? 1 : 0, nextImageData || null, req.params.id]
    );

    const updated = await get('SELECT * FROM animals WHERE id = ?', [req.params.id]);
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Nie udało się zaktualizować zwierzęcia.', error: error.message });
  }
});

router.delete('/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const current = await get('SELECT * FROM animals WHERE id = ?', [req.params.id]);
    if (!current) {
      return res.status(404).json({ message: 'Nie znaleziono zwierzęcia.' });
    }

    await run('DELETE FROM animals WHERE id = ?', [req.params.id]);
    res.json({ message: 'Usunięto zwierzę.' });
  } catch (error) {
    res.status(500).json({ message: 'Nie udało się usunąć zwierzęcia.', error: error.message });
  }
});

router.patch('/:id/rent', requireAuth, async (req, res) => {
  try {
    const current = await get('SELECT * FROM animals WHERE id = ?', [req.params.id]);
    if (!current) {
      return res.status(404).json({ message: 'Nie znaleziono zwierzęcia.' });
    }

    if (!current.available) {
      return res.status(409).json({ message: 'Ten zwierzak jest już wypożyczony.' });
    }

    await run('UPDATE animals SET available = 0 WHERE id = ?', [req.params.id]);
    const updated = await get('SELECT * FROM animals WHERE id = ?', [req.params.id]);
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Nie udało się zmienić statusu.', error: error.message });
  }
});

module.exports = router;
