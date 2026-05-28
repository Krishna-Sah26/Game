const axios = require('axios');

async function fetchLiveCricket() {
  try {
    const response = await axios.get(
      'https://free-cricbuzz-cricket-api.p.rapidapi.com/cricket-livescores',
      {
        headers: {
          'X-RapidAPI-Key': process.env.CRICKET_API_KEY,
          'X-RapidAPI-Host': process.env.CRICKET_API_HOST
        }
      }
    );

    console.log('📦 API Full Response:', JSON.stringify(response.data, null, 2));

    const matches = response.data.response || [];

    console.log('🎯 Matches extracted:', matches.length, matches);

    if (matches.length === 0) {
      console.log('🔄 Using sample matches as fallback');
      return [
        {
          id: 'sample-1',
          name: 'India vs Pakistan (Sample)',
          status: 'live',
          sport: 'cricket',
          back_odds: [1.85, null, 2.10],
          lay_odds: [1.87, null, 2.12],
          min_bet: 100,
          max_bet: 25000
        },
        {
          id: 'sample-2',
          name: 'Australia vs England (Sample)',
          status: 'live',
          sport: 'cricket',
          back_odds: [2.20, null, 1.75],
          lay_odds: [2.22, null, 1.77],
          min_bet: 100,
          max_bet: 25000
        }
      ];
    }

    return matches.map(match => ({
      id: match.id || match.matchId || Math.random().toString(36).substr(2, 9),
      name: match.name || match.title || match.matchName || 'Match',
      status: match.status || 'upcoming',
      score: match.score,
      team1: match.team1,
      team2: match.team2,
      start_time: match.dateTimeGMT || match.startTime,
      sport: 'cricket',
      back_odds: [1.85, null, 2.10],
      lay_odds: [1.87, null, 2.12],
      min_bet: 100,
      max_bet: 25000
    }));

  } catch (error) {
    // Only log API error details once to avoid spamming terminal
    console.log('🔄 Using sample cricket matches (API quota exceeded)');
    return [
      {
        id: 'sample-1',
        name: 'India vs Pakistan (Sample)',
        status: 'live',
        sport: 'cricket',
        back_odds: [1.85, null, 2.10],
        lay_odds: [1.87, null, 2.12],
        min_bet: 100,
        max_bet: 25000
      },
      {
        id: 'sample-2',
        name: 'Australia vs England (Sample)',
        status: 'live',
        sport: 'cricket',
        back_odds: [2.20, null, 1.75],
        lay_odds: [2.22, null, 1.77],
        min_bet: 100,
        max_bet: 25000
      }
    ];
  }
}

async function fetchUpcomingCricket() {
  try {
    const response = await axios.get(
      'https://free-cricbuzz-cricket-api.p.rapidapi.com/cricket-schedule-matches',
      {
        headers: {
          'X-RapidAPI-Key': process.env.CRICKET_API_KEY,
          'X-RapidAPI-Host': process.env.CRICKET_API_HOST
        }
      }
    );
    return response.data.matches || [];
  } catch (error) {
    console.error('Upcoming Cricket Error:', error.message);
    return [];
  }
}

module.exports = { fetchLiveCricket, fetchUpcomingCricket };
