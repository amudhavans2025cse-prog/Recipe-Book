import express from 'express';
import { Recipe } from '../models/Recipe.js';

const router = express.Router();

function formatIngredient(ing) {
  if (typeof ing === 'string') return ing;
  return `${ing.quantity ? `${ing.quantity} ` : ''}${ing.name}`.trim();
}

function buildFallbackAnswer(recipe, question) {
  const q = String(question || '').toLowerCase();
  const prep = Number(recipe.prepTime || 0);
  const cook = Number(recipe.cookTime || 0);
  const total = prep + cook;
  const ingredientsText = recipe.ingredients.map(formatIngredient).join(', ').toLowerCase();

  if (q.includes('butter') || q.includes('substitute') || q.includes('instead')) {
    if (ingredientsText.includes('butter') || ingredientsText.includes('ghee')) {
      return `For ${recipe.title}, replace butter or ghee 1:1 with olive oil, avocado oil, or plant-based vegan butter. For creamy sauces, blended cashews or coconut milk also work smoothly.`;
    }
    return `If any step in ${recipe.title} calls for butter or oil, swap 1:1 with extra-virgin olive oil or neutral vegetable oil.`;
  }

  if (q.includes('healthier') || q.includes('healthy') || q.includes('calorie')) {
    return `To make ${recipe.title} lighter: reduce added oil/butter by 30%, substitute heavy cream with low-fat Greek yogurt, and add extra fiber-rich vegetables.`;
  }

  if (q.includes('oven') || q.includes('bake') || q.includes('stovetop')) {
    if (recipe.category === 'Desserts' || recipe.title.toLowerCase().includes('pizza')) {
      return `Yes! You can prepare ${recipe.title} without an oven using a heavy covered Dutch oven or thick skillet on low heat over a preheated salt layer or trivet.`;
    }
    return `${recipe.title} is cooked on the stovetop and does not require an oven.`;
  }

  if (q.includes('minute') || q.includes('time') || q.includes('long') || q.includes('cook')) {
    return `${recipe.title} takes ${prep} minutes to prep and ${cook} minutes to cook (${total} minutes total) for ${recipe.servings} servings.`;
  }

  return `For ${recipe.title} (${recipe.category}, ${recipe.difficulty}): total time is ${total} mins. ${
    recipe.cookingTips || 'Follow the numbered steps carefully for best texture and flavor.'
  }`;
}

router.post('/ask', async (req, res) => {
  const { recipeId, question, apiKey } = req.body || {};
  if (!question || !String(question).trim()) {
    return res.status(400).json({ error: 'Question is required.' });
  }

  const recipe = await Recipe.findOne({ id: recipeId });
  if (!recipe) {
    return res.status(404).json({ error: 'Recipe not found.' });
  }

  const effectiveKey = String(apiKey || process.env.GEMINI_API_KEY || '').trim();
  if (effectiveKey) {
    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
        effectiveKey
      )}`;

      const prompt = `You are RecipeBook Smart Assistant. Answer concisely in 2-4 helpful sentences based on this recipe:
Title: ${recipe.title}
Category: ${recipe.category} | Difficulty: ${recipe.difficulty}
Prep: ${recipe.prepTime}m | Cook: ${recipe.cookTime}m | Servings: ${recipe.servings}
Ingredients: ${recipe.ingredients.map(formatIngredient).join('; ')}
Instructions: ${recipe.instructions.join(' ')}
Question: ${question}`;

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
      });

      if (response.ok) {
        const data = await response.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) {
          return res.json({ answer: text.trim(), source: 'gemini' });
        }
      }
    } catch {
      // Fall back smoothly to deterministic culinary engine
    }
  }

  return res.json({
    answer: buildFallbackAnswer(recipe, question),
    source: 'assistant',
  });
});

export default router;
