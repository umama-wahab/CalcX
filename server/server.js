/**
 * server.js – CalcX Express Server
 * Entry point for the Node.js / Express backend.
 */

require('dotenv').config();
const express    = require('express');
const cors       = require('cors');
const path       = require('path');
const connectDB  = require('./config/db');
const calcRoutes = require('./routes/calculatorRoutes');

/* ── App Init ───────────────────────────────────────────────── */
const app  = express();
const PORT = process.env.PORT || 5000;

/* ── Connect to MongoDB ─────────────────────────────────────── */
connectDB();

/* ── Middleware ─────────────────────────────────────────────── */
app.use(cors({
  origin: process.env.CLIENT_ORIGIN || '*',
  methods: ['GET', 'POST', 'DELETE'],
}));
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: false }));

/* ── Request Logger (dev only) ──────────────────────────────── */
if (process.env.NODE_ENV !== 'production') {
  app.use((req, _res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
  });
}

/* ── API Routes ─────────────────────────────────────────────── */
app.use('/api', calcRoutes);

/* ── Serve Static Frontend ──────────────────────────────────── */
const clientPath = path.join(__dirname, '..', 'client');
app.use(express.static(clientPath));

// SPA fallback – serves index.html for all non-API routes
app.get(/^(?!\/api).*/, (_req, res) => {
  res.sendFile(path.join(clientPath, 'index.html'));
});

/* ── 404 Handler (API) ──────────────────────────────────────── */
app.use('/api/*', (_req, res) => {
  res.status(404).json({ message: 'API endpoint not found.' });
});

/* ── Global Error Handler ───────────────────────────────────── */
app.use((err, _req, res, _next) => {
  console.error('Unhandled error:', err.stack || err.message);
  res.status(err.status || 500).json({
    message: err.message || 'Internal server error.',
  });
});

/* ── Start Server ───────────────────────────────────────────── */
app.listen(PORT, () => {
  console.log(`\n🚀 CalcX server running on http://localhost:${PORT}`);
  console.log(`   Environment : ${process.env.NODE_ENV || 'development'}`);
  console.log(`   MongoDB URI : ${process.env.MONGODB_URI || 'mongodb://localhost:27017/calcx'}\n`);
});

module.exports = app;
