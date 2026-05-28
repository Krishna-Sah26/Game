const express = require('express');
const router = express.Router();
const {
  getProfile,
  getWallet,
  createDepositRequest,
  createWithdrawRequest,
  getTransactions,
  getBets,
  demoDeposit
} = require('../controllers/userController');
const auth = require('../middleware/auth');

router.get('/profile', auth, getProfile);
router.get('/wallet', auth, getWallet);
router.post('/deposit-request', auth, createDepositRequest);
router.post('/demo-deposit', auth, demoDeposit);
router.post('/withdraw-request', auth, createWithdrawRequest);
router.get('/transactions', auth, getTransactions);
router.get('/bets', auth, getBets);

module.exports = router;
