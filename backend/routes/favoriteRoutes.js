import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import { User } from '../models/User.js';

const router = express.Router();

router.get('/', requireAuth, async (req, res) => {
  const user = await User.findOne({ id: req.user.id });
  if (!user) {
    return res.status(404).json({ error: 'User not found.' });
  }
  return res.json({ favorites: user.favorites || [] });
});

router.post('/:recipeId/toggle', requireAuth, async (req, res) => {
  const { recipeId } = req.params;
  const user = await User.findOne({ id: req.user.id });
  if (!user) {
    return res.status(404).json({ error: 'User not found.' });
  }

  const current = user.favorites || [];
  const exists = current.includes(recipeId);
  user.favorites = exists
    ? current.filter((id) => id !== recipeId)
    : [...current, recipeId];

  await user.save();
  return res.json({ favorites: user.favorites, favorited: !exists });
});

export default router;
