import { Link } from 'react-router-dom';
import { Heart, UtensilsCrossed } from 'lucide-react';
import RecipeCard from '../components/RecipeCard';
import { useRecipes } from '../context/RecipeContext';

export default function Favorites() {
  const { favoriteRecipes } = useRecipes();

  return (
    <div className="animate-fade-in space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#DCE3ED] bg-white p-6 shadow-xs sm:flex-row sm:items-center">
        <div>
          <span className="text-xs font-semibold tracking-wide text-[#2D5B88] uppercase">
            Saved Collection
          </span>
          <h1 className="mt-1 text-2xl font-bold text-[#26364A]">My Favorites</h1>
          <p className="mt-1 text-sm text-[#5C6F84]">
            Quick access to your bookmarked recipes. Click the heart icon anytime to
            update your favorites.
          </p>
        </div>

        <span className="inline-flex items-center gap-2 self-start rounded-lg bg-[#B23A3A]/10 px-3.5 py-2 text-xs font-bold text-[#B23A3A] sm:self-auto">
          <Heart className="h-4 w-4 fill-current" />
          {favoriteRecipes.length} {favoriteRecipes.length === 1 ? 'Recipe' : 'Recipes'}
        </span>
      </div>

      {favoriteRecipes.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-white px-6 py-16 text-center">
          <Heart className="mx-auto h-10 w-10 text-[#B23A3A]" />
          <h2 className="mt-3 text-lg font-bold text-[#26364A]">
            No favorite recipes yet
          </h2>
          <p className="mx-auto mt-1 max-w-md text-xs text-[#5C6F84]">
            Tap the heart icon on any recipe card to save your favorite dishes here.
          </p>
          <Link
            to="/recipes"
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#203F63] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2D5B88]"
          >
            <UtensilsCrossed className="h-4 w-4" />
            Browse All Recipes
          </Link>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {favoriteRecipes.map((recipe) => (
            <RecipeCard key={recipe.id} recipe={recipe} />
          ))}
        </div>
      )}
    </div>
  );
}
