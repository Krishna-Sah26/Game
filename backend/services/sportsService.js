// Sample data for other sports (can be replaced with real APIs)
const sampleFootballMatches = [
  {
    id: 'football-1',
    name: 'Manchester United vs Liverpool',
    status: 'live',
    sport: 'football',
    back_odds: [2.5, 3.2, 2.8],
    lay_odds: [2.52, 3.22, 2.82],
    min_bet: 100,
    max_bet: 25000
  },
  {
    id: 'football-2',
    name: 'Barcelona vs Real Madrid',
    status: 'live',
    sport: 'football',
    back_odds: [2.1, 3.5, 2.9],
    lay_odds: [2.12, 3.52, 2.92],
    min_bet: 100,
    max_bet: 25000
  }
];

const sampleTennisMatches = [
  {
    id: 'tennis-1',
    name: 'Djokovic vs Nadal',
    status: 'live',
    sport: 'tennis',
    back_odds: [1.6, null, 2.4],
    lay_odds: [1.62, null, 2.42],
    min_bet: 100,
    max_bet: 25000
  },
  {
    id: 'tennis-2',
    name: 'Federer vs Williams',
    status: 'live',
    sport: 'tennis',
    back_odds: [1.8, null, 2.1],
    lay_odds: [1.82, null, 2.12],
    min_bet: 100,
    max_bet: 25000
  }
];

const sampleBasketballMatches = [
  {
    id: 'basketball-1',
    name: 'Lakers vs Bulls',
    status: 'live',
    sport: 'basketball',
    back_odds: [1.9, 2.3, null],
    lay_odds: [1.92, 2.32, null],
    min_bet: 100,
    max_bet: 25000
  }
];

const sampleBaseballMatches = [
  {
    id: 'baseball-1',
    name: 'Yankees vs Red Sox',
    status: 'live',
    sport: 'baseball',
    back_odds: [2.0, 1.9, null],
    lay_odds: [2.02, 1.92, null],
    min_bet: 100,
    max_bet: 25000
  }
];

const sampleTableTennisMatches = [
  {
    id: 'tabletennis-1',
    name: 'Ma Long vs Fan Zhendong',
    status: 'live',
    sport: 'table tennis',
    back_odds: [1.7, null, 2.2],
    lay_odds: [1.72, null, 2.22],
    min_bet: 100,
    max_bet: 25000
  }
];

function updateOddsRandomly(match) {
  const newMatch = { ...match };
  for (let i = 0; i < 3; i++) {
    if (newMatch.back_odds[i]) {
      newMatch.back_odds[i] = parseFloat((newMatch.back_odds[i] + (Math.random() - 0.5) * 0.2).toFixed(2));
    }
    if (newMatch.lay_odds[i]) {
      newMatch.lay_odds[i] = parseFloat((newMatch.lay_odds[i] + (Math.random() - 0.5) * 0.2).toFixed(2));
    }
  }
  return newMatch;
}

exports.getAllSportsMatches = async () => {
  // Combine all sports matches
  const allMatches = [
    ...sampleFootballMatches.map(updateOddsRandomly),
    ...sampleTennisMatches.map(updateOddsRandomly),
    ...sampleBasketballMatches.map(updateOddsRandomly),
    ...sampleBaseballMatches.map(updateOddsRandomly),
    ...sampleTableTennisMatches.map(updateOddsRandomly)
  ];
  
  return allMatches;
};
