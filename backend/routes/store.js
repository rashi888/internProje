const express = require('express');
const { Op } = require('sequelize');
const { authenticate, authorizeRoles } = require('../middleware/auth');
const { sequelize, initModels } = require('../models');

initModels();
const { Store, Rating, User } = sequelize.models;

const router = express.Router();

router.get('/', authenticate, async (req, res) => {
  const { name, address } = req.query;
  const where = {};
  if (name) where.name = { [Op.like]: `%${name}%` };
  if (address) where.address = { [Op.like]: `%${address}%` };

  const stores = await Store.findAll({
    where,
    include: [{ model: Rating, as: 'ratings' }],
  });

  const response = stores.map((store) => ({
    id: store.id,
    name: store.name,
    address: store.address,
    rating: store.ratings.length ? store.ratings.reduce((sum, item) => sum + item.score, 0) / store.ratings.length : 0,
  }));

  res.json(response);
});

router.get('/:storeId/ratings', authenticate, async (req, res) => {
  const ratings = await Rating.findAll({
    where: { storeId: req.params.storeId },
    include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email'] }],
  });
  res.json(ratings);
});

router.post('/:storeId/rating', authenticate, authorizeRoles('USER'), async (req, res) => {
  const { score } = req.body;
  const { storeId } = req.params;
  if (!score || score < 1 || score > 5) {
    return res.status(400).json({ message: 'Rating must be between 1 and 5' });
  }
  const [rating, created] = await Rating.findOrCreate({
    where: { storeId, userId: req.user.id },
    defaults: { score },
  });
  if (!created) {
    rating.score = score;
    await rating.save();
  }
  res.json(rating);
});

module.exports = router;
