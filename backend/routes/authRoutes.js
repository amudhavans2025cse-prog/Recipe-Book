import express from 'express';
import bcrypt from 'bcryptjs';
import { requireAuth, signToken } from '../middleware/auth.js';
import { User } from '../models/User.js';

const router = express.Router();

router.post('/register', async (req, res) => {
  const { name, email, password } = req.body || {};
  const cleanEmail = String(email || '').trim().toLowerCase();

  if (!name || String(name).trim().length < 2) {
    return res.status(400).json({ error: 'Name must be at least 2 characters.' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  if (!password || String(password).length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters.' });
  }

  const existing = await User.findOne({ email: cleanEmail });
  if (existing) {
    return res
      .status(409)
      .json({ error: 'An account with this email already exists.' });
  }

  const passwordHash = await bcrypt.hash(String(password), 10);
  const newUser = await User.create({
    id: `user-${Date.now()}`,
    name: String(name).trim(),
    email: cleanEmail,
    passwordHash,
    role: 'Home Chef',
    favorites: ['chicken-biryani', 'chocolate-cake'],
  });

  const token = signToken(newUser);
  return res.status(201).json({
    user: newUser.toSafeJSON(),
    favorites: newUser.favorites,
    token,
  });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  const cleanEmail = String(email || '').trim().toLowerCase();

  const user = await User.findOne({ email: cleanEmail });
  if (!user) {
    return res.status(401).json({
      error: 'Invalid email or password. Try chef@recipebook.app / password123.',
    });
  }

  const valid = await bcrypt.compare(String(password || ''), user.passwordHash);
  if (!valid) {
    return res.status(401).json({
      error: 'Invalid email or password. Try chef@recipebook.app / password123.',
    });
  }

  const token = signToken(user);
  return res.json({
    user: user.toSafeJSON(),
    favorites: user.favorites || [],
    token,
  });
});

router.get('/me', requireAuth, async (req, res) => {
  const user = await User.findOne({ id: req.user.id });
  if (!user) {
    return res.status(404).json({ error: 'User not found.' });
  }
  return res.json({ user: user.toSafeJSON(), favorites: user.favorites || [] });
});

router.put('/profile', requireAuth, async (req, res) => {
  const { name, role } = req.body || {};
  const user = await User.findOne({ id: req.user.id });
  if (!user) {
    return res.status(404).json({ error: 'User not found.' });
  }

  if (name && String(name).trim()) user.name = String(name).trim();
  if (role && String(role).trim()) user.role = String(role).trim();
  await user.save();

  return res.json({ user: user.toSafeJSON() });
});

export default router;
