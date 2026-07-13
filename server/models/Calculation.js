/**
 * Calculation.js – Mongoose Schema
 * Stores each calculation expression, result, and timestamp.
 */

const mongoose = require('mongoose');

const CalculationSchema = new mongoose.Schema(
  {
    expression: {
      type: String,
      required: [true, 'Expression is required'],
      trim: true,
      maxlength: [1000, 'Expression too long'],
    },
    result: {
      type: String,
      required: [true, 'Result is required'],
      trim: true,
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  {
    versionKey: false,
    toJSON: {
      transform(_, ret) {
        ret._id = ret._id.toString();
        return ret;
      },
    },
  }
);

// Index by timestamp for efficient history queries
CalculationSchema.index({ timestamp: -1 });

module.exports = mongoose.model('Calculation', CalculationSchema);
