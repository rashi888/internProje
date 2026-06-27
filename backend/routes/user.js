const express = require('express');
const bcrypt = require('bcryptjs');
const { authenticate, authorizeRoles } = require('../middleware/auth');
const { sequelize, initModels } = require('../models');

initModels();
const { User, Store, Rating } = sequelize.models;

const router = express.Router();
router.use(authenticate);

router.put('/password', async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) {
    return res.status(400).json({ message: 'Both passwords are required' });
  }
  const user = await User.findByPk(req.user.id);
  if (!user || !(await bcrypt.compare(currentPassword, user.password))) {
    return res.status(401).json({ message: 'Invalid current password' });
  }
  user.password = await bcrypt.hash(newPassword, 10);
  await user.save();
  res.json({ message: 'Password updated' });
});

router.get('/stores', async (req, res) => {
  const stores = await Store.findAll({ include: [{ model: Rating, as: 'ratings' }] });
  const response = await Promise.all(
    stores.map(async (store) => {
      const rating = store.ratings.length ? store.ratings.reduce((sum, r) => sum + r.score, 0) / store.ratings.length : 0;
      const userRating = await Rating.findOne({ where: { storeId: store.id, userId: req.user.id } });
      return {
        id: store.id,
        name: store.name,
        address: store.address,
        overallRating: rating,
        submittedRating: userRating ? userRating.score : null,
      };
    })
  );
  res.json(response);
});

router.get('/store-owner/dashboard', authorizeRoles('STORE_OWNER'), async (req, res) => {
  const stores = await Store.findAll({ where: { ownerId: req.user.id }, include: [{ model: Rating, as: 'ratings', include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email'] }] }] });
  const response = stores.map((store) => ({
    storeId: store.id,
    name: store.name,
    averageRating: store.ratings.length ? store.ratings.reduce((sum, r) => sum + r.score, 0) / store.ratings.length : 0,
    reviewers: store.ratings.map((rating) => ({
      userId: rating.user.id,
      name: rating.user.name,
      email: rating.user.email,
      score: rating.score,
    })),
  }));
  res.json(response);
});

module.exports = router;
