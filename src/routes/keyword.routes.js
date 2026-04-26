const express = require('express');
const { Op } = require('sequelize');
const { Keyword } = require('../models');
const serpService = require('../services/serp.service');

const router = express.Router();

router.get('/top', async (req, res, next) => {
  try {
    const niche = req.query.niche;
    const minScore = Number(req.query.minScore || 8);
    const limit = Number(req.query.limit || 10);

    const where = {
      opportunityScore: {
        [Op.gte]: minScore,
      },
    };

    if (niche) {
      where.niche = niche;
    }

    const keywords = await Keyword.findAll({
      where,
      limit,
      order: [['opportunityScore', 'DESC']],
    });

    res.json({
      success: true,
      data: keywords,
    });
  } catch (error) {
    next(error);
  }
});

router.post('/analyze/:id', async (req, res, next) => {
  try {
    const keyword = await Keyword.findByPk(req.params.id);

    if (!keyword) {
      return res.status(404).json({
        success: false,
        message: 'Keyword not found',
      });
    }

    const analysis = await serpService.analyzeSERP(keyword.query);

    res.json({
      success: true,
      data: {
        keyword,
        analysis,
      },
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
