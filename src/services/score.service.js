const commercialWords = [
  'buy',
  'best',
  'review',
  'price',
  'cheap',
  'discount',
  'near me',
  'vs',
  'top',
  'calculator',
  'course',
  'app',
  'exchange',
  'wallet',
];

const weakWords = [
  'what is',
  'wiki',
  'meaning',
  'definition',
];

const calculateCommercialScore = (query) => {
  const q = query.toLowerCase();

  let score = 1;

  commercialWords.forEach((word) => {
    if (q.includes(word)) score += 2;
  });

  weakWords.forEach((word) => {
    if (q.includes(word)) score -= 1;
  });

  return Math.max(0, Math.min(score, 5));
};

const calculateOpportunityScore = ({ commercialScore, competitionScore }) => {
  return commercialScore * 2 + competitionScore;
};

module.exports = {
  calculateCommercialScore,
  calculateOpportunityScore,
};
