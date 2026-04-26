const axios = require('axios');

const letters = 'abcdefghijklmnopqrstuvwxyz'.split('');

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const fetchGoogleSuggest = async (query) => {
  try {
    const { data } = await axios.get(
      'https://suggestqueries.google.com/complete/search',
      {
        params: {
          client: 'firefox',
          q: query,
        },
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36',
          Accept: 'application/json,text/plain,*/*',
        },
        timeout: 10000,
      }
    );

    return data[1] || [];
  } catch (error) {
    console.warn(
      `[suggest] failed for "${query}":`,
      error.response?.status || error.message
    );

    return [];
  }
};

const collectSuggestions = async (seed) => {
  let results = [];

  for (const letter of letters) {
    const suggestions = await fetchGoogleSuggest(`${seed} ${letter}`);
    results.push(...suggestions);
    await sleep(250);
  }

  return [...new Set(results)];
};

module.exports = {
  collectSuggestions,
};
