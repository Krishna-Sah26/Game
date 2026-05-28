const mongoose = require('mongoose');

const matchSchema = new mongoose.Schema({
  external_id: { type: String },
  sport: { type: String, required: true },
  name: { type: String, required: true },
  status: { type: String, default: 'upcoming', enum: ['live', 'upcoming', 'completed'] },
  start_time: { type: Date },
  back_odds: { type: [Number], default: [null, null, null] },
  lay_odds: { type: [Number], default: [null, null, null] },
  min_bet: { type: Number, default: 100 },
  max_bet: { type: Number, default: 25000 },
  updated_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Match', matchSchema);
