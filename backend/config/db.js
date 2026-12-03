import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { SEED_RECIPES } from '../data/seedRecipes.js';
import { Recipe } from '../models/Recipe.js';
import { User } from '../models/User.js';

const DEFAULT_URI = 'mongodb://127.0.0.1:27017/Recipe_Book';

async function seedDatabaseIfEmpty() {
  const userCount = await User.countDocuments();
  if (userCount === 0) {
    const passwordHash = await bcrypt.hash('password123', 10);
    await User.create({
      id: 'user-demo-1',
      name: 'Chef Amudha',
      email: 'chef@recipebook.app',
      passwordHash,
      role: 'Head Chef',
      favorites: ['chicken-biryani', 'paneer-butter-masala', 'chocolate-cake'],
    });
  }

  const recipeCount = await Recipe.countDocuments();
  if (recipeCount === 0) {
    await Recipe.insertMany(SEED_RECIPES);
  }
}

export async function connectDatabase() {
  const mongoUri = process.env.MONGODB_URI || DEFAULT_URI;

  await mongoose.connect(mongoUri, {
    dbName: 'Recipe_Book',
  });

  await seedDatabaseIfEmpty();
  console.log('Connected to MongoDB database: Recipe_Book');
}
