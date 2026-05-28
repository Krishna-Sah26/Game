const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  phone: { type: String, required: true, unique: true },
  username: { type: String, unique: true, sparse: true },
  name: { type: String },
  wallet_balance: { type: Number, default: 0 },
  status: { type: String, default: 'active', enum: ['active', 'blocked'] },
  role: { type: String, default: 'user', enum: ['user', 'admin'] },
  referral_code: { type: String, unique: true },
  referred_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  created_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', userSchema);
