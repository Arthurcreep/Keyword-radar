const highCompetitionWords = [
  'price',
  'exchange',
  'wallet',
  'app',
  'buy',
  'binance',
  'coinbase',
  'etf',
];

const lowCompetitionWords = [
  'calculator',
  'checker',
  'tool',
  'map',
  'estimator',
  'course',
  'template',
];

const countWords = (query) => {
  return query.trim().split(/\s+/).length;
};

const calculateHeuristicCompetitionScore = (query) => {
  const q = query.toLowerCase();

  let score = 3;

  highCompetitionWords.forEach((word) => {
    if (q.includes(word)) score -= 1;
  });

  lowCompetitionWords.forEach((word) => {
    if (q.includes(word)) score += 1;
  });

  if (countWords(q) >= 4) {
    score += 1;
  }

  return Math.max(1, Math.min(score, 5));
};

const analyzeCompetition = async (query) => {
  const competitionScore = calculateHeuristicCompetitionScore(query);

  return {
    query,
    method: 'heuristic',
    competitionScore,
  };
};

module.exports = {
  analyzeCompetition,
  calculateHeuristicCompetitionScore,
};
