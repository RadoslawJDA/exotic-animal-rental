require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { initDb } = require('./db');
const { requireApiKey } = require('./middleware/auth');
const authRoutes = require('./routes/auth');
const animalsRoutes = require('./routes/animals');

const app = express();

app.use(cors());
app.use(express.json({ limit: '5mb' }));

app.get('/health', (req, res) => {
  res.json({ ok: true });
});

app.use('/api', requireApiKey);
app.use('/api/auth', authRoutes);
app.use('/api/animals', animalsRoutes);

const port = process.env.PORT || 4000;

async function start() {
  await initDb();
  app.listen(port, () => {
    console.log(`API działa na http://localhost:${port}`);
  });
}

start().catch((error) => {
  console.error('Nie udało się uruchomić serwera:', error);
  process.exit(1);
});

app.get('/', (req, res) => {
  res.send('API działa');
});