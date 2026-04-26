const express = require('express');
const { Seed } = require('../models');

const router = express.Router();

router.post('/', async (req, res, next) => {
  try {
    const seed = await Seed.create(req.body);

    res.status(201).json({
      success: true,
      data: seed,
    });
  } catch (error) {
    next(error);
  }
});

router.get('/', async (req, res, next) => {
  try {
    const seeds = await Seed.findAll({
      order: [['createdAt', 'DESC']],
    });

    res.json({
      success: true,
      data: seeds,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
