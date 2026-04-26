const fs = require('fs');

const report = JSON.parse(fs.readFileSync('report_v3.json', 'utf8'));

const scoreCluster = (cluster) => {
  return (
    cluster.avgRank * 0.6 +
    Math.log10(cluster.count + 1) * 2
  );
};

const results = [];

for (const nicheBlock of report) {
  for (const cluster of nicheBlock.topBaseTopics) {
    const score = scoreCluster(cluster);

    results.push({
      niche: nicheBlock.niche,
      baseTopic: cluster.baseTopic,
      count: cluster.count,
      avgRank: Number(cluster.avgRank.toFixed(2)),
      decisionScore: Number(score.toFixed(2)),
      modifiers: cluster.modifiers,
      topKeywords: cluster.topKeywords.slice(0, 5),
    });
  }
}

const ranked = results.sort((a, b) => b.decisionScore - a.decisionScore);

console.log('\n=== TOP OPPORTUNITIES ===\n');

ranked.slice(0, 15).forEach((item, i) => {
  console.log(`${i + 1}. ${item.niche} → ${item.baseTopic}`);
  console.log(`   decisionScore=${item.decisionScore} | avgRank=${item.avgRank} | count=${item.count}`);
  console.log(`   modifiers: ${item.modifiers.slice(0, 8).join(', ')}`);
  console.log('');
});

fs.writeFileSync('decision_report.json', JSON.stringify(ranked, null, 2));

console.log('✅ SAVED → decision_report.json');
