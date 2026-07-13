/**
 * calculatorRoutes.js – CalcX API Routes
 * Mounts all calculator-related endpoints on /api.
 */

const express = require('express');
const router  = express.Router();
const {
  saveCalculation,
  getHistory,
  deleteEntry,
  clearHistory,
} = require('../controllers/calculatorController');

// POST   /api/calculate       – save a new calculation
router.post('/calculate', saveCalculation);

// GET    /api/history         – retrieve all history
router.get('/history', getHistory);

// DELETE /api/history/:id     – delete one entry
router.delete('/history/:id', deleteEntry);

// DELETE /api/history         – clear all history
router.delete('/history', clearHistory);

module.exports = router;
