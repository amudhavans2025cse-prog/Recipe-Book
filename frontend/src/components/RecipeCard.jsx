import { Link } from 'react-router-dom';
import { Clock, Flame, Heart, Star } from 'lucide-react';
import { FALLBACK_RECIPE_IMAGE } from '../data/recipes';
import { useRecipes } from '../context/RecipeContext';

const DIFFICULTY_BADGES = {
  Easy: 'bg-[#2E8B65]/12 text-[#2E8B65] border-[#2E8B65]/25',
  Medium: 'bg-[#B77B22]/12 text-[#B77B22] border-[#B77B22]/25',
  Hard: 'bg-[#B23A3A]/12 text-[#B23A3A] border-[#B23A3A]/25',
};

export default function RecipeCard({ recipe }) {
  const { isFavorite, toggleFavorite } = useRecipes();
  const favorited = isFavorite(recipe.id);

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-[#DCE3ED] bg-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      {/* Recipe Image */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#EDF2F7]">
        <Link to={`/recipes/${recipe.id}`} className="block h-full w-full">
          <img
            src={recipe.image || FALLBACK_RECIPE_IMAGE}
            alt={recipe.title}
            onError={(e) => {
              e.currentTarget.src = FALLBACK_RECIPE_IMAGE;
            }}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            loading="lazy"
          />
        </Link>

        {/* Category Badge */}
        <span className="pointer-events-none absolute top-3 left-3 rounded-md bg-[#203F63]/90 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-xs">
          {recipe.category}
        </span>

        {/* Favorite Icon */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleFavorite(recipe.id);
          }}
          aria-label={
            favorited
              ? `Remove ${recipe.title} from favorites`
              : `Add ${recipe.title} to favorites`
          }
          className={`absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full border shadow-xs transition ${
            favorited
              ? 'border-[#B23A3A] bg-[#B23A3A] text-white'
              : 'border-[#DCE3ED] bg-white/95 text-[#5C6F84] hover:text-[#B23A3A]'
          }`}
        >
          <Heart className={`h-4 w-4 ${favorited ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2">
          <span
            className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
              DIFFICULTY_BADGES[recipe.difficulty] || DIFFICULTY_BADGES.Medium
            }`}
          >
            {recipe.difficulty}
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#26364A]">
            <Star className="h-3.5 w-3.5 fill-[#B77B22] text-[#B77B22]" />
            {Number(recipe.rating || 4.8).toFixed(1)}
          </span>
        </div>

        <Link to={`/recipes/${recipe.id}`} className="mt-2.5 block">
          <h3 className="line-clamp-1 text-base font-bold text-[#26364A] transition group-hover:text-[#2D5B88]">
            {recipe.title}
          </h3>
        </Link>

        <p className="mt-1 line-clamp-2 flex-1 text-xs leading-relaxed text-[#5C6F84]">
          {recipe.description}
        </p>

        {/* Prep & Cook Times */}
        <div className="mt-3.5 flex items-center justify-between border-t border-[#EDF2F7] pt-3 text-xs text-[#5C6F84]">
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-[#2D5B88]" />
            Prep: {recipe.prepTime}m
          </span>
          <span className="inline-flex items-center gap-1">
            <Flame className="h-3.5 w-3.5 text-[#B77B22]" />
            Cook: {recipe.cookTime}m
          </span>
        </div>

        <Link
          to={`/recipes/${recipe.id}`}
          className="mt-3 inline-flex w-full items-center justify-center rounded-lg bg-[#203F63] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#2D5B88]"
        >
          View Recipe
        </Link>
      </div>
    </article>
  );
}
