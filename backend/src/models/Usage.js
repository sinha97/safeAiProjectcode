const mongoose = require('mongoose');

const usageSchema = new mongoose.Schema({
  date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
  service: { type: String, required: true, trim: true, lowercase: true },
  region: { type: String, required: true, trim: true },
  requests: { type: Number, required: true, min: 0, validate: Number.isInteger },
  errors: { type: Number, required: true, min: 0, validate: Number.isInteger },
  p95_ms: { type: Number, default: null, min: 0 },
  cost_usd: { type: Number, default: null, min: 0 }
}, {
  collection: 'daily_usage',
  versionKey: false,
  timestamps: false,
  suppressReservedKeysWarning: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

usageSchema.index({ date: 1, service: 1, region: 1 }, { unique: true });
usageSchema.virtual('errorRate').get(function errorRate() {
  return this.requests ? this.errors / this.requests : 0;
});

module.exports = mongoose.models.Usage || mongoose.model('Usage', usageSchema);
