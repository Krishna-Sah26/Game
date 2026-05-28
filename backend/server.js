require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const Match = require('./models/Match');
const { fetchLiveCricket } = require('./services/cricketService');
const { getAllSportsMatches } = require('./services/sportsService');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(express.json());

// Attach io to app so routes/controllers can access it
app.set('io', io);

mongoose.connect(process.env.MONGODB_URI)
  .then(async () => {
    console.log('✅ MongoDB connected');
    // Create/update default admin user
    const User = require('./models/User');
    let adminUser = await User.findOne({ phone: '+9779806840014' });
    if (!adminUser) {
      adminUser = new User({
        phone: '+9779806840014',
        role: 'admin',
        wallet_balance: 0,
        referral_code: 'ADMIN001'
      });
      await adminUser.save();
      console.log('✅ Default admin user created');
    } else {
      // Always make sure this user is an admin
      adminUser.role = 'admin';
      await adminUser.save();
      console.log('✅ Admin user confirmed with role:', adminUser.role);
    }
  })
  .catch(err => console.log('❌ MongoDB connection error:', err));

// API Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/user', require('./routes/user'));
app.use('/api/bets', require('./routes/bets'));
app.use('/api/matches', require('./routes/matches'));
app.use('/api/admin', require('./routes/admin'));

async function fetchAndUpdateMatches() {
  try {
    // Fetch cricket matches from API
    const cricketMatches = await fetchLiveCricket();
    
    // Fetch other sports from our sample service
    const otherSportsMatches = await getAllSportsMatches();
    
    // Combine all matches
    const allMatches = [...cricketMatches, ...otherSportsMatches];
    
    console.log(`🔍 Total matches fetched: ${allMatches.length}`);
    
    // Update or insert matches in database
    for (const match of allMatches) {
      await Match.findOneAndUpdate(
        { external_id: match.id },
        {
          external_id: match.id,
          sport: match.sport,
          name: match.name,
          status: match.status === 'live' ? 'live' : 'upcoming',
          start_time: match.start_time,
          back_odds: match.back_odds,
          lay_odds: match.lay_odds,
          min_bet: match.min_bet,
          max_bet: match.max_bet,
          updated_at: new Date()
        },
        { upsert: true, returnDocument: 'after' }
      );
    }
    
    // Get all live matches and emit via Socket.IO
    const liveMatches = await Match.find({ status: 'live' });
    io.emit('matches_updated', liveMatches);
    console.log(`📡 Sent ${liveMatches.length} live matches to all clients`);
    
  } catch (error) {
    console.error('❌ Error in fetchAndUpdateMatches:', error);
  }
}

async function startLiveUpdates() {
  console.log('🏁 Starting live sports updates...');
  await fetchAndUpdateMatches();
  
  // Update matches every 30 seconds
  setInterval(async () => {
    await fetchAndUpdateMatches();
  }, 30000);
}

io.on('connection', async (socket) => {
  console.log('🔌 Client connected');
  
  // Send current live matches to new client
  try {
    const matches = await Match.find({ status: 'live' });
    socket.emit('matches_updated', matches);
  } catch (error) {
    console.error('❌ Error sending initial matches:', error);
  }
  
  socket.on('disconnect', () => {
    console.log('🔌 Client disconnected');
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Backend server running on port ${PORT}`);
  startLiveUpdates();
});
