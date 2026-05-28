const Bet = require('../models/Bet');
const Match = require('../models/Match');
const User = require('../models/User');

exports.placeBet = async (req, res) => {
  try {
    const { match_id, bet_type, selection, odds, stake } = req.body;
    if (req.user.wallet_balance < stake) {
      return res.status(400).json({ message: 'Insufficient balance' });
    }
    const match = await Match.findOne({ _id: match_id }) || await Match.findOne({ external_id: match_id });
    if (!match) {
      return res.status(404).json({ message: 'Match not found' });
    }
    const potential_win = stake * odds;
    const bet = new Bet({
      user_id: req.user._id,
      match_id,
      match_name: match.name,
      bet_type,
      selection,
      odds,
      stake,
      potential_win,
      status: 'pending'
    });
    req.user.wallet_balance -= stake;
    await req.user.save();
    await bet.save();
    res.json({ bet, message: 'Bet placed successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error placing bet', error: error.message });
  }
};

exports.getBet = async (req, res) => {
  try {
    const bet = await Bet.findById(req.params.id);
    if (!bet) {
      return res.status(404).json({ message: 'Bet not found' });
    }
    res.json({ bet });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching bet', error: error.message });
  }
};
