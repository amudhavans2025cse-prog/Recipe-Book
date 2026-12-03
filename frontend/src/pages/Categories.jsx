import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CakeSlice,
  CupSoda,
  Sandwich,
  Sun,
  Sunrise,
  Utensils,
} from 'lucide-react';
import RecipeCard from '../components/RecipeCard';
import { RECIPE_CATEGORIES } from '../data/recipes';
import { useRecipes } from '../context/RecipeContext';

const CATEGORY_META = {
  Breakfast: {
    desc: 'Morning staples, dosas, idlis & wholesome starts',
    icon: Sunrise,
  },
  Lunch: {
    desc: 'Balanced bowls, fried rice & midday comfort food',
    icon: Sun,
  },
  Dinner: {
    desc: 'Signature curries, biryanis, pastas & homemade pizzas',
    icon: Utensils,
  },
  Desserts: {
    desc: 'Cakes, puddings & sweet treats for every occasion',
    icon: CakeSlice,
  },
  Snacks: {
    desc: 'Light bites, fruit salads & quick cravings',
    icon: Sandwich,
  },
  Beverages: {
    desc: 'Refreshing smoothies, shakes & chilled drinks',
    icon: CupSoda,
  },
};

export default function Categories() {
  const { recipes } = useRecipes();
  const categories = RECIPE_CATEGORIES.filter((c) => c !== 'All');
  const [activeCategory, setActiveCategory] = useState('Breakfast');

  const categoryRecipes = recipes.filter((r) => r.category === activeCategory);

  return (
    <div className="animate-fade-in space-y-6">
      <div className="rounded-xl border border-[#DCE3ED] bg-white p-6 shadow-xs">
        <span className="text-xs font-semibold tracking-wide text-[#2D5B88] uppercase">
          Organize by Meal Type
        </span>
        <h1 className="mt-1 text-2xl font-bold text-[#26364A]">Recipe Categories</h1>
        <p className="mt-1 text-sm text-[#5C6F84]">
          Select any category below to inspect matching dishes or jump straight to the
          full collection.
        </p>
      </div>

      {/* Category Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => {
          const meta = CATEGORY_META[cat] || { desc: 'Curated dishes', icon: Utensils };
          const Icon = meta.icon;
          const count = recipes.filter((r) => r.category === cat).length;
          const isSelected = activeCategory === cat;

          return (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`flex flex-col justify-between rounded-xl border p-5 text-left transition ${
                isSelected
                  ? 'border-[#203F63] bg-[#203F63] text-white shadow-sm'
                  : 'border-[#DCE3ED] bg-white text-[#26364A] hover:border-[#2D5B88] hover:shadow-xs'
              }`}
            >
              <div className="flex items-center justify-between">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-lg ${
                    isSelected
                      ? 'bg-white/15 text-white'
                      : 'bg-[#F4F6FA] text-[#203F63]'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                    isSelected
                      ? 'bg-white/20 text-white'
                      : 'bg-[#F4F6FA] text-[#203F63]'
                  }`}
                >
                  {count} {count === 1 ? 'dish' : 'dishes'}
                </span>
              </div>

              <div className="mt-4">
                <h2 className="text-base font-bold">{cat}</h2>
                <p
                  className={`mt-1 text-xs ${
                    isSelected ? 'text-white/80' : 'text-[#5C6F84]'
                  }`}
                >
                  {meta.desc}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Category Recipes */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#26364A]">
            {activeCategory} Recipes ({categoryRecipes.length})
          </h2>
          <Link
            to={`/recipes?category=${encodeURIComponent(activeCategory)}`}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#2D5B88] hover:underline"
          >
            Open in All Recipes <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {categoryRecipes.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-white p-10 text-center text-xs text-[#5C6F84]">
            No recipes in {activeCategory} yet.{' '}
            <Link to="/add-recipe" className="font-semibold text-[#203F63] underline">
              Add one now
            </Link>
            .
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {categoryRecipes.map((recipe) => (
              <RecipeCard key={recipe.id} recipe={recipe} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
