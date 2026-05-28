const mongoose = require('mongoose');

const betSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  match_id: { type: String, required: true },
  match_name: { type: String, required: true },
  bet_type: { type: String, required: true, enum: ['back', 'lay'] },
  selection: { type: String, required: true },
  odds: { type: Number, required: true },
  stake: { type: Number, required: true },
  potential_win: { type: Number, required: true },
  status: { type: String, default: 'pending', enum: ['pending', 'won', 'lost', 'cancelled'] },
  result: { type: String },
  created_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Bet', betSchema);
