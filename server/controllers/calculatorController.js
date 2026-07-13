/**
 * calculatorController.js – CalcX Business Logic
 * Handles all calculator-related request processing.
 */

const Calculation = require('../models/Calculation');

/* ── Helper: safe send ────────────────────────────────────── */
const send = (res, status, payload) => res.status(status).json(payload);

/* ─────────────────────────────────────────────────────────── */

/**
 * POST /api/calculate
 * Saves a calculation (expression + result) to MongoDB.
 * Validation: non-empty, reasonable length, no DB failure.
 */
exports.saveCalculation = async (req, res) => {
  const { expression, result } = req.body;

  // Validate
  if (!expression || typeof expression !== 'string' || expression.trim() === '') {
    return send(res, 400, { message: 'Expression is required and must be a non-empty string.' });
  }
  if (!result || typeof result !== 'string' || result.trim() === '') {
    return send(res, 400, { message: 'Result is required.' });
  }
  if (expression.length > 1000) {
    return send(res, 400, { message: 'Expression exceeds maximum length of 1000 characters.' });
  }

  try {
    const calc = await Calculation.create({
      expression: expression.trim(),
      result: result.trim(),
      timestamp: new Date(),
    });
    return send(res, 201, calc.toJSON());
  } catch (err) {
    console.error('saveCalculation error:', err.message);
    return send(res, 500, { message: 'Failed to save calculation. Please try again.' });
  }
};

/* ─────────────────────────────────────────────────────────── */

/**
 * GET /api/history
 * Returns all calculations sorted newest-first (limit 500).
 */
exports.getHistory = async (req, res) => {
  try {
    const history = await Calculation.find()
      .sort({ timestamp: -1 })
      .limit(500)
      .lean();

    // Normalize _id to string for client
    const normalized = history.map(h => ({
      ...h,
      _id: h._id.toString(),
    }));

    return send(res, 200, normalized);
  } catch (err) {
    console.error('getHistory error:', err.message);
    return send(res, 500, { message: 'Failed to retrieve history.' });
  }
};

/* ─────────────────────────────────────────────────────────── */

/**
 * DELETE /api/history/:id
 * Deletes a single history entry by MongoDB _id.
 */
exports.deleteEntry = async (req, res) => {
  const { id } = req.params;

  // Validate ObjectId format
  if (!id || !/^[a-f\d]{24}$/i.test(id)) {
    return send(res, 400, { message: 'Invalid entry ID.' });
  }

  try {
    const deleted = await Calculation.findByIdAndDelete(id);
    if (!deleted) {
      return send(res, 404, { message: 'Entry not found.' });
    }
    return send(res, 200, { message: 'Entry deleted successfully.', _id: id });
  } catch (err) {
    console.error('deleteEntry error:', err.message);
    return send(res, 500, { message: 'Failed to delete entry.' });
  }
};

/* ─────────────────────────────────────────────────────────── */

/**
 * DELETE /api/history
 * Clears the entire history collection.
 */
exports.clearHistory = async (req, res) => {
  try {
    const result = await Calculation.deleteMany({});
    return send(res, 200, {
      message: `History cleared. ${result.deletedCount} entries removed.`,
      deletedCount: result.deletedCount,
    });
  } catch (err) {
    console.error('clearHistory error:', err.message);
    return send(res, 500, { message: 'Failed to clear history.' });
  }
};
