const express = require('express');
const router = express.Router();
const Match = require('../models/Match');

router.get('/live', async (req, res) => {
  try {
    const matches = await Match.find({ status: 'live' });
    res.json({ matches });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching live matches', error: error.message });
  }
});

router.get('/upcoming', async (req, res) => {
  try {
    const matches = await Match.find({ status: 'upcoming' });
    res.json({ matches });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching upcoming matches', error: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const match = await Match.findById(req.params.id);
    if (!match) {
      return res.status(404).json({ message: 'Match not found' });
    }
    res.json({ match });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching match', error: error.message });
  }
});

module.exports = router;
