const fs = require('fs');

const INPUT_FILE = 'seed_validation_report.json';
const OUTPUT_FILE = 'radar_final.json';

if (!fs.existsSync(INPUT_FILE)) {
  console.error(`Missing ${INPUT_FILE}. Run: node validate_seeds.js`);
  process.exit(1);
}

const raw = JSON.parse(fs.readFileSync(INPUT_FILE, 'utf8'));

const MARKET_GROUPS = {
  health: [
    'mental health',
    'therapy',
    'self care',
    'wellness',
    'meditation',
    'sleep tracker',
    'ai wellness',
  ],
  finance: [
    'budget',
    'budgeting',
    'money management',
    'personal finance',
    'expense',
    'expense tracker',
    'manage money',
  ],
  femtech: [
    'period',
    'pregnancy',
    'fertility',
    'women health',
    'baby tracker',
  ],
  productivity: [
    'habit',
    'todo',
    'to do',
    'productivity',
    'task management',
  ],
  utilities: [
    'password manager',
    'privacy',
    'vpn',
    'utility',
  ],
  ai: [
    'ai apps',
    'ai tools',
    'ai chatbots',
    'ai content',
    'ai productivity',
  ],
  fitness: [
    'fitness',
    'workout',
    'diet tracker',
    'running',
  ],
  travel: [
    'cheap flights',
    'flight booking',
    'travel apps',
  ],
  crypto: [
    'crypto wallet',
    'crypto portfolio',
    'crypto',
    'bitcoin wallet',
  ],
  adult: [
    'hookup',
    'dating',
    'sex apps',
    'casual dating',
  ],
  pet: [
    'pet',
    'dog training',
  ],
  beauty: [
    'beauty',
    'skincare',
    'makeup',
  ],
  parenting: [
    'parenting',
    'baby tracker',
    'senior care',
    'elderly care',
  ],
  education: [
    'coding',
    'online courses',
    'learning',
    'course',
  ],
  food: [
    'food delivery',
    'meal planner',
    'recipe',
  ],
  shopping: [
    'shopping',
    'ar shopping',
  ],
  entertainment: [
    'streaming',
    'entertainment',
    'music',
    'podcast',
  ],
};

const HARD_MARKET_PENALTIES = {
  health: 0.85,       // strong demand, but regulated / sensitive / noisy
  crypto: 0.75,       // high demand, very competitive / trust-heavy
  travel: 0.8,        // huge incumbents
  adult: 0.75,        // platform/payment restrictions
  ai: 0.85,           // crowded and fast-moving
};

const DEFAULT_MARKET_FACTOR = 1.0;

const STOP_TOP_KEYWORDS = [
  'programs near me',
  'housing programs',
  'outpatient programs',
  'iop mental health',
];

function norm(text) {
  return String(text || '').toLowerCase();
}

function getMarketGroup(item) {
  const haystack = `${norm(item.value)} ${norm(item.niche)} ${item.topKeywords?.map(k => norm(k.query)).join(' ') || ''}`;

  for (const [group, tokens] of Object.entries(MARKET_GROUPS)) {
    if (tokens.some(token => haystack.includes(token))) {
      return group;
    }
  }

  return item.niche || 'other';
}

function isNoisyKeyword(keyword) {
  const q = norm(keyword.query);
  return STOP_TOP_KEYWORDS.some(stop => q.includes(stop));
}

function cleanTopKeywords(topKeywords = []) {
  return topKeywords
    .filter(k => !isNoisyKeyword(k))
    .slice(0, 10);
}

function calcFinalScore(item) {
  const marketGroup = getMarketGroup(item);
  const marketFactor = HARD_MARKET_PENALTIES[marketGroup] || DEFAULT_MARKET_FACTOR;

  const keywordVolumeScore = Math.min(10, Math.log10((item.totalKeywords || 0) + 1) * 4);
  const opportunity = Number(item.avgOpportunity || 0);
  const commercial = Number(item.commercialRatio || 0) * 10;
  const pain = Number(item.painRatio || 0) * 10;

  const rawScore =
    opportunity * 0.42 +
    commercial * 0.22 +
    pain * 0.18 +
    keywordVolumeScore * 0.18;

  return Number((rawScore * marketFactor - Number(item.saturationPenalty || 0)).toFixed(2));
}

const enriched = raw.map(item => {
  const marketGroup = getMarketGroup(item);
  const cleanedTopKeywords = cleanTopKeywords(item.topKeywords || []);

  return {
    ...item,
    marketGroup,
    finalScore: calcFinalScore(item),
    topKeywords: cleanedTopKeywords,
  };
});

const grouped = {};

for (const item of enriched) {
  if (!grouped[item.marketGroup]) grouped[item.marketGroup] = [];
  grouped[item.marketGroup].push(item);
}

const marketReport = Object.entries(grouped)
  .map(([marketGroup, items]) => {
    const sortedItems = [...items].sort((a, b) => b.finalScore - a.finalScore);

    const avgFinalScore =
      sortedItems.reduce((sum, item) => sum + item.finalScore, 0) / sortedItems.length;

    const totalKeywords =
      sortedItems.reduce((sum, item) => sum + Number(item.totalKeywords || 0), 0);

    const avgOpportunity =
      sortedItems.reduce((sum, item) => sum + Number(item.avgOpportunity || 0), 0) / sortedItems.length;

    const avgPain =
      sortedItems.reduce((sum, item) => sum + Number(item.painRatio || 0), 0) / sortedItems.length;

    const avgCommercial =
      sortedItems.reduce((sum, item) => sum + Number(item.commercialRatio || 0), 0) / sortedItems.length;

    return {
      marketGroup,
      marketScore: Number(avgFinalScore.toFixed(2)),
      itemsCount: sortedItems.length,
      totalKeywords,
      avgOpportunity: Number(avgOpportunity.toFixed(2)),
      avgPainRatio: Number(avgPain.toFixed(2)),
      avgCommercialRatio: Number(avgCommercial.toFixed(2)),
      topSeeds: sortedItems.slice(0, 10).map(item => ({
        value: item.value,
        niche: item.niche,
        finalScore: item.finalScore,
        seedScore: item.seedScore,
        totalKeywords: item.totalKeywords,
        avgOpportunity: item.avgOpportunity,
        commercialRatio: item.commercialRatio,
        painRatio: item.painRatio,
        topKeywords: item.topKeywords,
      })),
    };
  })
  .sort((a, b) => b.marketScore - a.marketScore);

const seedReport = enriched
  .sort((a, b) => b.finalScore - a.finalScore)
  .map(item => ({
    value: item.value,
    niche: item.niche,
    marketGroup: item.marketGroup,
    finalScore: item.finalScore,
    seedScore: item.seedScore,
    totalKeywords: item.totalKeywords,
    avgOpportunity: item.avgOpportunity,
    commercialRatio: item.commercialRatio,
    painRatio: item.painRatio,
    saturationPenalty: item.saturationPenalty,
    topKeywords: item.topKeywords,
  }));

const output = {
  generatedAt: new Date().toISOString(),
  summary: {
    totalSeeds: raw.length,
    totalMarkets: marketReport.length,
    bestMarket: marketReport[0]?.marketGroup || null,
    bestSeed: seedReport[0]?.value || null,
  },
  markets: marketReport,
  seeds: seedReport,
};

fs.writeFileSync(OUTPUT_FILE, JSON.stringify(output, null, 2));

console.log('\n=== RADAR FINAL: MARKETS ===\n');

marketReport.slice(0, 15).forEach((market, i) => {
  console.log(`${i + 1}. ${market.marketGroup}`);
  console.log(
    `   marketScore=${market.marketScore} | seeds=${market.itemsCount} | totalKeywords=${market.totalKeywords}`
  );
  console.log(
    `   avgOpp=${market.avgOpportunity} | commercial=${market.avgCommercialRatio} | pain=${market.avgPainRatio}`
  );
  console.log(`   topSeeds: ${market.topSeeds.slice(0, 5).map(s => s.value).join(' | ')}`);
  console.log('');
});

console.log('\n=== RADAR FINAL: TOP SEEDS ===\n');

seedReport.slice(0, 25).forEach((seed, i) => {
  console.log(`${i + 1}. ${seed.marketGroup} → ${seed.value}`);
  console.log(
    `   finalScore=${seed.finalScore} | keywords=${seed.totalKeywords} | avgOpp=${seed.avgOpportunity} | pain=${seed.painRatio}`
  );
  console.log(`   top: ${seed.topKeywords.slice(0, 3).map(k => k.query).join(' | ')}`);
  console.log('');
});

console.log(`✅ SAVED → ${OUTPUT_FILE}`);
