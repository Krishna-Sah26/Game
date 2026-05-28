const express = require('express');
const router = express.Router();
const {
  getUsers,
  getDeposits,
  approveDeposit,
  rejectDeposit,
  getWithdrawals,
  approveWithdrawal,
  getBets,
  getStats,
  addUserBalance
} = require('../controllers/adminController');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');

router.get('/users', auth, admin, getUsers);
router.get('/deposits', auth, admin, getDeposits);
router.post('/deposits/:id/approve', auth, admin, approveDeposit);
router.post('/deposits/:id/reject', auth, admin, rejectDeposit);
router.get('/withdrawals', auth, admin, getWithdrawals);
router.post('/withdrawals/:id/approve', auth, admin, approveWithdrawal);
router.get('/bets', auth, admin, getBets);
router.get('/stats', auth, admin, getStats);
router.post('/users/:id/balance', auth, admin, addUserBalance);

module.exports = router;
