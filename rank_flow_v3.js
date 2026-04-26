const axios = require('axios');
const fs = require('fs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const niches = ['health', 'education', 'crypto', 'finance', 'travel'];

const BASE_TOPICS = [
  'mental health apps',
  'weight loss supplements',
  'fitness trackers',
  'coding courses',
  'online courses',
  'language apps',
  'crypto wallet',
  'bitcoin wallet',
  'crypto portfolio',
  'budgeting apps',
  'stock trading',
  'personal loans',
  'cheap flights',
  'travel hacks',
];

const INTENT_WORDS = [
  'best', 'top', 'free', 'review', 'reviews', 'reddit',
  'vs', 'near me', 'near', 'me', 'for', 'with', 'and',
  'to', 'of', 'in', 'on', 'app', 'apps'
];

const calcRank = (k) => (
  k.opportunityScore * 0.6 +
  k.commercialScore * 0.3 -
  k.competitionScore * 0.2
);

const findBaseTopic = (query) => {
  const q = query.toLowerCase();

  const matched = BASE_TOPICS
    .filter(topic => q.includes(topic))
    .sort((a, b) => b.length - a.length);

  if (matched.length > 0) return matched[0];

  const words = q
    .split(/\s+/)
    .filter(w => !INTENT_WORDS.includes(w))
    .slice(0, 3);

  return words.join(' ');
};

const extractModifier = (query, baseTopic) => {
  let q = query.toLowerCase();

  q = q.replace(baseTopic, '');

  for (const word of INTENT_WORDS) {
    q = q.replace(new RegExp(`\\b${word}\\b`, 'g'), '');
  }

  return q.replace(/\s+/g, ' ').trim() || 'general';
};

async function run() {
  const finalReport = [];

  for (const niche of niches) {
    console.log(`\n=== ${niche.toUpperCase()} ===`);

    const resp = await axios.get(
      `http://localhost:3000/api/keywords/top?niche=${niche}&minScore=5&limit=150`
    );

    const keywords = resp.data.data.map(k => {
      const baseTopic = findBaseTopic(k.query);
      const modifier = extractModifier(k.query, baseTopic);

      return {
        ...k,
        rank: calcRank(k),
        baseTopic,
        modifier,
      };
    });

    const clusters = {};

    for (const k of keywords) {
      if (!clusters[k.baseTopic]) clusters[k.baseTopic] = [];
      clusters[k.baseTopic].push(k);
    }

    const clusterList = Object.entries(clusters)
      .map(([baseTopic, items]) => {
        const avgRank = items.reduce((s, x) => s + x.rank, 0) / items.length;

        const modifiers = [...new Set(items.map(x => x.modifier))]
          .filter(Boolean)
          .slice(0, 15);

        return {
          baseTopic,
          count: items.length,
          avgRank,
          modifiers,
          topKeywords: items
            .sort((a, b) => b.rank - a.rank)
            .slice(0, 10)
            .map(k => ({
              id: k.id,
              query: k.query,
              rank: Number(k.rank.toFixed(2)),
              opportunityScore: k.opportunityScore,
              commercialScore: k.commercialScore,
              competitionScore: k.competitionScore,
              modifier: k.modifier,
            })),
        };
      })
      .sort((a, b) => b.avgRank - a.avgRank);

    console.log('\nTOP BASE TOPICS:');
    clusterList.slice(0, 10).forEach((c, i) => {
      console.log(
        `${i + 1}. ${c.baseTopic} | avgRank=${c.avgRank.toFixed(2)} | count=${c.count}`
      );
      console.log(`   modifiers: ${c.modifiers.join(', ')}`);
    });

    finalReport.push({
      niche,
      topBaseTopics: clusterList.slice(0, 20),
    });

    await sleep(300);
  }

  fs.writeFileSync('report_v3.json', JSON.stringify(finalReport, null, 2));
  console.log('\n✅ SAVED → report_v3.json');
}

run().catch((err) => {
  console.error(err.response?.data || err.message);
});
