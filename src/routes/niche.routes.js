const express = require('express');
const { Op, fn, col } = require('sequelize');
const { Seed, Keyword } = require('../models');
const suggestService = require('../services/suggest.service');
const scoreService = require('../services/score.service');
const competitionService = require('../services/competition.service');

const router = express.Router();

router.post('/batch-scan', async (req, res, next) => {
  try {
    const { seeds } = req.body;

    if (!Array.isArray(seeds) || seeds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'seeds must be a non-empty array',
      });
    }

    const results = [];

    for (const item of seeds) {
      const value = item.value;
      const niche = item.niche;

      if (!value || !niche) continue;

      const [seed] = await Seed.findOrCreate({
        where: { value },
        defaults: { value, niche },
      });

      const suggestions = await suggestService.collectSuggestions(seed.value);

      const keywords = suggestions.map((query) => {
        const commercialScore = scoreService.calculateCommercialScore(query);
        const competitionScore =
          competitionService.calculateHeuristicCompetitionScore(query);

        return {
          query,
          niche: seed.niche,
          seedId: seed.id,
          commercialScore,
          competitionScore,
          opportunityScore: scoreService.calculateOpportunityScore({
            commercialScore,
            competitionScore,
          }),
        };
      });

      await Keyword.bulkCreate(keywords, {
        ignoreDuplicates: true,
      });

      results.push({
        seed: seed.value,
        niche: seed.niche,
        collected: keywords.length,
      });
    }

    res.json({
      success: true,
      results,
    });
  } catch (error) {
    next(error);
  }
});

router.get('/stats', async (req, res, next) => {
  try {
    const stats = await Keyword.findAll({
      attributes: [
        'niche',
        [fn('COUNT', col('id')), 'totalKeywords'],
        [fn('AVG', col('commercialScore')), 'avgCommercialScore'],
        [fn('AVG', col('competitionScore')), 'avgCompetitionScore'],
        [fn('AVG', col('opportunityScore')), 'avgOpportunityScore'],
      ],
      group: ['niche'],
      order: [[fn('AVG', col('opportunityScore')), 'DESC']],
    });

    const highOpportunity = await Keyword.findAll({
      attributes: [
        'niche',
        [fn('COUNT', col('id')), 'highOpportunityCount'],
      ],
      where: {
        opportunityScore: {
          [Op.gte]: 8,
        },
      },
      group: ['niche'],
    });

    res.json({
      success: true,
      data: {
        stats,
        highOpportunity,
      },
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
