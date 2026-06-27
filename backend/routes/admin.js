const express = require('express');
const bcrypt = require('bcryptjs');
const { Op } = require('sequelize');
const { authenticate, authorizeRoles } = require('../middleware/auth');
const { sequelize, initModels } = require('../models');

initModels();
const { User, Store, Rating } = sequelize.models;

const router = express.Router();

router.use(authenticate, authorizeRoles('ADMIN'));

router.get('/dashboard', async (req, res) => {
  const userCount = await User.count();
  const storeCount = await Store.count();
  const ratingCount = await Rating.count();
  res.json({ userCount, storeCount, ratingCount });
});

router.post('/users', async (req, res) => {
  const { name, email, password, address, role } = req.body;
  if (!name || !email || !password || !address || !role) {
    return res.status(400).json({ message: 'Missing required fields' });
  }
  if (!['ADMIN', 'USER', 'STORE_OWNER'].includes(role)) {
    return res.status(400).json({ message: 'Invalid role' });
  }
  const existing = await User.findOne({ where: { email } });
  if (existing) {
    return res.status(400).json({ message: 'Email already exists' });
  }
  const hashed = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, password: hashed, address, role });
  res.status(201).json({ id: user.id, name: user.name, email: user.email, role: user.role });
});

router.get('/users', async (req, res) => {
  const { name, email, address, role } = req.query;
  const where = {};
  if (name) where.name = { [Op.like]: `%${name}%` };
  if (email) where.email = { [Op.like]: `%${email}%` };
  if (address) where.address = { [Op.like]: `%${address}%` };
  if (role) where.role = role;
  const users = await User.findAll({ where });
  res.json(users);
});

router.get('/stores', async (req, res) => {
  const { name, email, address } = req.query;
  const where = {};
  if (name) where.name = { [Op.like]: `%${name}%` };
  if (email) where.email = { [Op.like]: `%${email}%` };
  if (address) where.address = { [Op.like]: `%${address}%` };
  const stores = await Store.findAll({ include: [{ model: Rating, as: 'ratings' }] });
  const filtered = stores
    .filter((store) => {
      if (name && !store.name.includes(name)) return false;
      if (email && !store.email.includes(email)) return false;
      if (address && !store.address.includes(address)) return false;
      return true;
    })
    .map((store) => ({
      id: store.id,
      name: store.name,
      email: store.email,
      address: store.address,
      rating: store.ratings.length ? store.ratings.reduce((a, r) => a + r.score, 0) / store.ratings.length : 0,
    }));
  res.json(filtered);
});

router.post('/stores', async (req, res) => {
  const { name, email, address, ownerId } = req.body;
  if (!name || !email || !address) {
    return res.status(400).json({ message: 'Missing required fields' });
  }
  const store = await Store.create({ name, email, address, ownerId: ownerId || null });
  res.status(201).json(store);
});

router.get('/users/:id', async (req, res) => {
  const user = await User.findByPk(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json({ id: user.id, name: user.name, email: user.email, address: user.address, role: user.role });
});

module.exports = router;
