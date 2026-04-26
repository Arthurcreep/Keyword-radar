const fs = require('fs');
const axios = require('axios');

const API = 'http://localhost:3000';
const input = JSON.parse(fs.readFileSync('seeds_v2.json', 'utf8'));
const seeds = input.seeds;

const commercialWords = [
  'best', 'review', 'reviews', 'vs', 'comparison', 'alternative',
  'alternatives', 'free', 'paid', 'price', 'pricing', '2025', '2026',
  'buy', 'cheap', 'discount', 'deal', 'app', 'apps'
];

const painWords = [
  'for', 'with', 'without', 'how to', 'help', 'manage', 'track',
  'tracker', 'students', 'kids', 'teens', 'young adults', 'couples',
  'adhd', 'debt', 'money', 'health', 'care', 'privacy', 'safe'
];

const saturationPenaltyWords = [
  'crypto wallet',
  'cheap flights',
  'dating apps',
  'ai tools',
  'mobile games',
  'shopping apps',
  'streaming apps'
];

function hasAny(text, words) {
  const q = text.toLowerCase();
  return words.some(w => q.includes(w));
}

function calcSeedScore({ total, avgOpportunity, commercialRatio, painRatio, saturationPenalty }) {
  const demandScore = Math.min(10, Math.log10(total + 1) * 4);

  return (
    demandScore * 0.3 +
    avgOpportunity * 0.35 +
    commercialRatio * 10 * 0.2 +
    painRatio * 10 * 0.15 -
    saturationPenalty
  );
}

async function getKeywords(niche) {
  const resp = await axios.get(
    `${API}/api/keywords/top?niche=${encodeURIComponent(niche)}&minScore=1&limit=1000`
  );
  return resp.data.data || [];
}

async function run() {
  const results = [];
  const cache = new Map();

  for (const seed of seeds) {
    const niche = seed.niche;
    const value = seed.value.toLowerCase();

    if (!cache.has(niche)) {
      console.log(`Loading niche: ${niche}`);
      cache.set(niche, await getKeywords(niche));
    }

    const all = cache.get(niche);

    const seedWords = value.split(/\s+/).filter(w => w.length > 2);

    const matched = all.filter(k => {
      const q = k.query.toLowerCase();
      return seedWords.some(w => q.includes(w));
    });

    const unique = [];
    const seen = new Set();

    for (const k of matched) {
      if (!seen.has(k.query)) {
        seen.add(k.query);
        unique.push(k);
      }
    }

    const total = unique.length;

    const avgOpportunity = total
      ? unique.reduce((s, k) => s + Number(k.opportunityScore || 0), 0) / total
      : 0;

    const commercialCount = unique.filter(k => hasAny(k.query, commercialWords)).length;
    const painCount = unique.filter(k => hasAny(k.query, painWords)).length;

    const commercialRatio = total ? commercialCount / total : 0;
    const painRatio = total ? painCount / total : 0;

    const saturationPenalty = saturationPenaltyWords.some(w => value.includes(w)) ? 1.5 : 0;

    const seedScore = calcSeedScore({
      total,
      avgOpportunity,
      commercialRatio,
      painRatio,
      saturationPenalty,
    });

    results.push({
      value: seed.value,
      niche,
      totalKeywords: total,
      avgOpportunity: Number(avgOpportunity.toFixed(2)),
      commercialRatio: Number(commercialRatio.toFixed(2)),
      painRatio: Number(painRatio.toFixed(2)),
      saturationPenalty,
      seedScore: Number(seedScore.toFixed(2)),
      topKeywords: unique
        .sort((a, b) => Number(b.opportunityScore) - Number(a.opportunityScore))
        .slice(0, 10)
        .map(k => ({
          query: k.query,
          opportunityScore: k.opportunityScore,
          commercialScore: k.commercialScore,
          competitionScore: k.competitionScore,
        }))
    });
  }

  const ranked = results.sort((a, b) => b.seedScore - a.seedScore);

  console.log('\n=== TOP SEEDS ===\n');

  ranked.slice(0, 30).forEach((r, i) => {
    console.log(`${i + 1}. ${r.niche} → ${r.value}`);
    console.log(`   seedScore=${r.seedScore} | total=${r.totalKeywords} | avgOpp=${r.avgOpportunity} | commercial=${r.commercialRatio} | pain=${r.painRatio}`);
    console.log(`   top: ${r.topKeywords.slice(0, 3).map(k => k.query).join(' | ')}`);
    console.log('');
  });

  fs.writeFileSync('seed_validation_report.json', JSON.stringify(ranked, null, 2));

  console.log('✅ SAVED → seed_validation_report.json');
}

run().catch(err => {
  console.error(err.response?.data || err.message);
});
