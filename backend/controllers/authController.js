const jwt = require('jsonwebtoken');
const User = require('../models/User');

exports.demoLogin = async (req, res) => {
  try {
    // Create or find a demo user
    const demoPhone = '9999999999';
    let user = await User.findOne({ phone: demoPhone });
    if (!user) {
      const referralCode = 'DEMO' + Math.random().toString(36).substring(2, 6).toUpperCase();
      user = new User({ 
        phone: demoPhone, 
        referral_code: referralCode,
        wallet_balance: 50000 // Demo wallet balance!
      });
      await user.save();
    } else {
      // Ensure demo user has enough balance
      if (user.wallet_balance < 10000) {
        user.wallet_balance = 50000;
        await user.save();
      }
    }
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });
    res.json({ token, user, message: 'Demo login successful!' });
  } catch (error) {
    console.error('Demo login error:', error);
    res.status(500).json({ message: 'Error in demo login', error: error.message });
  }
};

exports.sendOtp = async (req, res) => {
  try {
    const { phone } = req.body;
    res.json({ message: 'OTP sent successfully (demo mode)', otp: '123456' });
  } catch (error) {
    res.status(500).json({ message: 'Error sending OTP', error: error.message });
  }
};

exports.verifyOtp = async (req, res) => {
  try {
    const { phone, otp } = req.body;
    if (otp !== '123456') {
      return res.status(400).json({ message: 'Invalid OTP' });
    }
    let user = await User.findOne({ phone });
    if (!user) {
      const referralCode = 'REF' + Math.random().toString(36).substring(2, 8).toUpperCase();
      user = new User({ phone, referral_code: referralCode });
      await user.save();
    }
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });
    res.json({ token, user });
  } catch (error) {
    res.status(500).json({ message: 'Error verifying OTP', error: error.message });
  }
};

exports.getMe = async (req, res) => {
  try {
    res.json({ user: req.user });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching user', error: error.message });
  }
};
