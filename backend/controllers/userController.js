const User = require('../models/User');
const Transaction = require('../models/Transaction');
const Bet = require('../models/Bet');

exports.demoDeposit = async (req, res) => {
  try {
    const { amount } = req.body;
    if (!amount || amount <= 0) {
      return res.status(400).json({ message: 'Invalid amount' });
    }
    
    req.user.wallet_balance += amount;
    
    const transaction = new Transaction({
      user_id: req.user._id,
      type: 'deposit',
      amount: amount,
      status: 'approved',
      processed_at: new Date()
    });
    
    await req.user.save();
    await transaction.save();
    
    res.json({ transaction, user: req.user, message: 'Demo deposit successful!' });
  } catch (error) {
    console.error('Demo deposit error:', error);
    res.status(500).json({ message: 'Error processing demo deposit', error: error.message });
  }
};

exports.getProfile = async (req, res) => {
  try {
    res.json({ user: req.user });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching profile', error: error.message });
  }
};

exports.getWallet = async (req, res) => {
  try {
    res.json({ balance: req.user.wallet_balance });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching wallet', error: error.message });
  }
};

exports.createDepositRequest = async (req, res) => {
  try {
    const { amount, utr_number, screenshot_url } = req.body;
    const transaction = new Transaction({
      user_id: req.user._id,
      type: 'deposit',
      amount,
      utr_number,
      screenshot_url,
      status: 'pending'
    });
    await transaction.save();
    res.json({ transaction, message: 'Deposit request created successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error creating deposit request', error: error.message });
  }
};

exports.createWithdrawRequest = async (req, res) => {
  try {
    const { amount } = req.body;
    if (req.user.wallet_balance < amount) {
      return res.status(400).json({ message: 'Insufficient balance' });
    }
    const transaction = new Transaction({
      user_id: req.user._id,
      type: 'withdrawal',
      amount,
      status: 'pending'
    });
    await transaction.save();
    res.json({ transaction, message: 'Withdrawal request created successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error creating withdrawal request', error: error.message });
  }
};

exports.getTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find({ user_id: req.user._id }).sort({ created_at: -1 });
    res.json({ transactions });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching transactions', error: error.message });
  }
};

exports.getBets = async (req, res) => {
  try {
    const bets = await Bet.find({ user_id: req.user._id }).sort({ created_at: -1 });
    res.json({ bets });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching bets', error: error.message });
  }
};
