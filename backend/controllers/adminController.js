const User = require('../models/User');
const Transaction = require('../models/Transaction');
const Bet = require('../models/Bet');
const Match = require('../models/Match');

exports.getUsers = async (req, res) => {
  try {
    const users = await User.find().sort({ created_at: -1 });
    res.json({ users });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching users', error: error.message });
  }
};

exports.getDeposits = async (req, res) => {
  try {
    const deposits = await Transaction.find({ type: 'deposit', status: 'pending' }).populate('user_id').sort({ created_at: -1 });
    res.json({ deposits });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching deposits', error: error.message });
  }
};

exports.approveDeposit = async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id);
    if (!transaction) {
      return res.status(404).json({ message: 'Deposit request not found' });
    }
    const user = await User.findById(transaction.user_id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    user.wallet_balance += transaction.amount;
    transaction.status = 'approved';
    transaction.processed_at = new Date();
    await user.save();
    await transaction.save();
    
    // Emit Socket.IO event to update user's wallet live
    const io = req.app.get('io');
    io.emit(`wallet_updated_${user._id}`, { balance: user.wallet_balance });
    
    res.json({ transaction, message: 'Deposit approved successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error approving deposit', error: error.message });
  }
};

exports.rejectDeposit = async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id);
    if (!transaction) {
      return res.status(404).json({ message: 'Deposit request not found' });
    }
    transaction.status = 'rejected';
    transaction.processed_at = new Date();
    await transaction.save();
    res.json({ transaction, message: 'Deposit rejected successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error rejecting deposit', error: error.message });
  }
};

exports.getWithdrawals = async (req, res) => {
  try {
    const withdrawals = await Transaction.find({ type: 'withdrawal', status: 'pending' }).populate('user_id').sort({ created_at: -1 });
    res.json({ withdrawals });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching withdrawals', error: error.message });
  }
};

exports.approveWithdrawal = async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id);
    if (!transaction) {
      return res.status(404).json({ message: 'Withdrawal request not found' });
    }
    transaction.status = 'approved';
    transaction.processed_at = new Date();
    await transaction.save();
    res.json({ transaction, message: 'Withdrawal approved successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error approving withdrawal', error: error.message });
  }
};

exports.getBets = async (req, res) => {
  try {
    const bets = await Bet.find().populate('user_id').sort({ created_at: -1 });
    res.json({ bets });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching bets', error: error.message });
  }
};

exports.addUserBalance = async (req, res) => {
  try {
    const user_id = req.params.id || req.body.user_id;
    const { amount, admin_note } = req.body;
    const parsedAmount = Number(amount);

    if (!user_id) {
      return res.status(400).json({ message: 'User is required' });
    }

    if (!parsedAmount || parsedAmount <= 0) {
      return res.status(400).json({ message: 'Valid amount is required' });
    }

    const user = await User.findById(user_id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.wallet_balance += parsedAmount;
    await user.save();
    
    // Create transaction record
    const transaction = new Transaction({
      user_id: user._id,
      type: 'deposit',
      amount: parsedAmount,
      status: 'approved',
      payment_method: 'admin_manual',
      admin_note: admin_note || 'Manual balance added by admin',
      processed_at: new Date()
    });
    await transaction.save();
    
    // Emit Socket.IO event
    const io = req.app.get('io');
    io.emit(`wallet_updated_${user._id}`, {
      balance: user.wallet_balance,
      source: 'admin_manual',
      note: transaction.admin_note
    });
    
    res.json({ user, transaction, message: 'Balance added successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error adding balance', error: error.message });
  }
};

exports.getStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const totalDepositsToday = await Transaction.countDocuments({
      type: 'deposit',
      status: 'approved',
      created_at: { $gte: startOfDay }
    });
    const pendingRequests = await Transaction.countDocuments({ status: 'pending' });
    const totalBets = await Bet.countDocuments();
    res.json({ totalUsers, totalDepositsToday, pendingRequests, totalBets });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching stats', error: error.message });
  }
};
