const express = require('express');
const router = express.Router();
const { placeBet, getBet } = require('../controllers/betController');
const auth = require('../middleware/auth');

router.post('/place', auth, placeBet);
router.get('/:id', auth, getBet);

module.exports = router;
