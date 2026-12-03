import express from 'express';
import { SEED_RECIPES } from '../data/seedRecipes.js';
import { requireAuth } from '../middleware/auth.js';
import { Recipe } from '../models/Recipe.js';
import { User } from '../models/User.js';

const router = express.Router();

router.get('/', async (req, res) => {
  const { category, q } = req.query;
  const filter = {};

  if (category && category !== 'All') {
    filter.category = category;
  }

  if (q && String(q).trim()) {
    const regex = new RegExp(String(q).trim(), 'i');
    filter.$or = [{ title: regex }, { description: regex }, { category: regex }];
  }

  const recipes = await Recipe.find(filter).sort({ createdAt: -1 });
  return res.json({ recipes });
});

router.get('/:id', async (req, res) => {
  const recipe = await Recipe.findOne({ id: req.params.id });
  if (!recipe) {
    return res.status(404).json({ error: 'Recipe not found.' });
  }
  return res.json({ recipe });
});

router.post('/', requireAuth, async (req, res) => {
  const body = req.body || {};
  if (!body.title || !Array.isArray(body.ingredients) || !Array.isArray(body.instructions)) {
    return res.status(400).json({ error: 'Title, ingredients, and instructions are required.' });
  }

  const newRecipe = await Recipe.create({
    id: `recipe-${Date.now()}`,
    title: String(body.title).trim(),
    description: String(body.description || '').trim(),
    image: body.image || '/images/homemade-pizza.jpg',
    category: body.category || 'Dinner',
    difficulty: body.difficulty || 'Medium',
    prepTime: Number(body.prepTime || 0),
    cookTime: Number(body.cookTime || 0),
    servings: Number(body.servings || 1),
    cookingTips: String(body.cookingTips || '').trim(),
    ingredients: body.ingredients,
    instructions: body.instructions,
    nutrition: body.nutrition || {
      calories: 380,
      protein: '14g',
      carbs: '44g',
      fat: '14g',
      fiber: '4g',
    },
    rating: 5.0,
    reviews: [],
    isUserCreated: true,
    createdBy: req.user.id,
  });

  return res.status(201).json({ recipe: newRecipe });
});

router.put('/:id', requireAuth, async (req, res) => {
  const updates = { ...req.body };
  delete updates.id;
  delete updates._id;

  const updated = await Recipe.findOneAndUpdate(
    { id: req.params.id },
    { $set: updates },
    { new: true, runValidators: true }
  );

  if (!updated) {
    return res.status(404).json({ error: 'Recipe not found.' });
  }
  return res.json({ recipe: updated });
});

router.delete('/:id', requireAuth, async (req, res) => {
  const deleted = await Recipe.findOneAndDelete({ id: req.params.id });
  if (!deleted) {
    return res.status(404).json({ error: 'Recipe not found.' });
  }

  await User.updateMany({}, { $pull: { favorites: req.params.id } });
  return res.json({ success: true });
});

router.post('/:id/reviews', requireAuth, async (req, res) => {
  const { author, rating, comment } = req.body || {};
  if (!author || !comment) {
    return res.status(400).json({ error: 'Author and comment are required.' });
  }

  const recipe = await Recipe.findOne({ id: req.params.id });
  if (!recipe) {
    return res.status(404).json({ error: 'Recipe not found.' });
  }

  const review = {
    id: `rev-${Date.now()}`,
    author: String(author).trim(),
    rating: Number(rating || 5),
    comment: String(comment).trim(),
    date: new Date().toISOString().split('T')[0],
  };

  recipe.reviews.unshift(review);
  recipe.rating = Number(
    (
      recipe.reviews.reduce((sum, item) => sum + Number(item.rating), 0) /
      recipe.reviews.length
    ).toFixed(1)
  );

  await recipe.save();
  return res.status(201).json({ recipe });
});

router.post('/reset', requireAuth, async (req, res) => {
  await Recipe.deleteMany({});
  const inserted = await Recipe.insertMany(SEED_RECIPES);
  const defaultFavorites = ['chicken-biryani', 'paneer-butter-masala', 'chocolate-cake'];

  await User.findOneAndUpdate(
    { id: req.user.id },
    { $set: { favorites: defaultFavorites } }
  );

  return res.json({ recipes: inserted, favorites: defaultFavorites });
});

export default router;
