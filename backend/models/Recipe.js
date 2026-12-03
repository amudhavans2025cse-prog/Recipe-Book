import mongoose from 'mongoose';

const ingredientSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    quantity: { type: String, default: '', trim: true },
  },
  { _id: false }
);

const reviewSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    author: { type: String, required: true, trim: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true, trim: true },
    date: { type: String, required: true },
  },
  { _id: false }
);

const nutritionSchema = new mongoose.Schema(
  {
    calories: { type: Number, default: 380 },
    protein: { type: String, default: '14g' },
    carbs: { type: String, default: '44g' },
    fat: { type: String, default: '14g' },
    fiber: { type: String, default: '4g' },
  },
  { _id: false }
);

const recipeSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '', trim: true },
    image: { type: String, default: '/images/homemade-pizza.jpg' },
    category: { type: String, default: 'Dinner', index: true },
    difficulty: { type: String, default: 'Medium' },
    prepTime: { type: Number, default: 15 },
    cookTime: { type: Number, default: 20 },
    servings: { type: Number, default: 4 },
    cookingTips: { type: String, default: '' },
    ingredients: { type: [ingredientSchema], default: [] },
    instructions: { type: [String], default: [] },
    nutrition: { type: nutritionSchema, default: () => ({}) },
    rating: { type: Number, default: 5.0 },
    reviews: { type: [reviewSchema], default: [] },
    isUserCreated: { type: Boolean, default: false },
    createdBy: { type: String, default: null },
  },
  {
    timestamps: true,
    versionKey: false,
    toJSON: {
      transform(_doc, ret) {
        delete ret._id;
        return ret;
      },
    },
  }
);

export const Recipe = mongoose.model('Recipe', recipeSchema);
