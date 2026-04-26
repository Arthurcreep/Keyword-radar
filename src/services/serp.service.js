const axios = require('axios');
const cheerio = require('cheerio');

const weakDomains = [
  'reddit.com',
  'quora.com',
  'medium.com',
  'youtube.com',
  'stackexchange.com',
  'stackoverflow.com',
  'github.com',
];

const fetchSERP = async (query) => {
  try {
    const { data } = await axios.get('https://duckduckgo.com/html/', {
      params: { q: query },
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      },
      timeout: 15000,
    });

    const $ = cheerio.load(data);
    const links = [];

    $('a[href^="http"]').each((_, el) => {
      const href = $(el).attr('href');
      if (!href) return;

      try {
        const url = new URL(href);
        const domain = url.hostname.replace('www.', '');

        if (
          domain.includes('duckduckgo.com') ||
          domain.includes('google.com')
        ) {
          return;
        }

        links.push({
          url: href,
          domain,
        });
      } catch (_) {}
    });

    const unique = [];
    const seen = new Set();

    for (const item of links) {
      if (!seen.has(item.domain)) {
        seen.add(item.domain);
        unique.push(item);
      }
    }

    return unique.slice(0, 10);
  } catch (error) {
    console.warn('[SERP failed]', query, error.response?.status || error.message);
    return [];
  }
};

const analyzeSERP = async (query) => {
  const results = await fetchSERP(query);
  const domains = results.map((item) => item.domain);

  const weakCount = domains.filter((domain) =>
    weakDomains.some((weak) => domain.includes(weak))
  ).length;

  const weakRatio = domains.length ? weakCount / domains.length : 0;

  return {
    method: 'duckduckgo',
    domains,
    weakCount,
    totalDomains: domains.length,
    weakRatio,
  };
};

module.exports = {
  analyzeSERP,
};
