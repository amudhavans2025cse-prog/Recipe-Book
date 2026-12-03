import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowUpDown,
  Clock,
  FolderKanban,
  Heart,
  Plus,
  RotateCcw,
  UtensilsCrossed,
} from 'lucide-react';
import CategoryFilter from '../components/CategoryFilter';
import RecipeCard from '../components/RecipeCard';
import { RECIPE_CATEGORIES } from '../data/recipes';
import { useRecipes } from '../context/RecipeContext';

export default function Dashboard({
  searchQuery = '',
  onClearSearch,
  pageTitle = 'Discover Your Next Favourite Recipe',
  pageSubtitle = 'Manage your culinary workspace, track favorites, and explore curated dishes.',
}) {
  const { recipes, favorites } = useRecipes();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialCat = searchParams.get('category') || 'All';
  const [selectedCategory, setSelectedCategory] = useState(
    RECIPE_CATEGORIES.includes(initialCat) ? initialCat : 'All'
  );
  const [sortBy, setSortBy] = useState('recent');

  useEffect(() => {
    const urlCat = searchParams.get('category') || 'All';
    setSelectedCategory(RECIPE_CATEGORIES.includes(urlCat) ? urlCat : 'All');
  }, [searchParams]);

  const categoryCounts = useMemo(() => {
    const map = { All: recipes.length };
    for (const cat of RECIPE_CATEGORIES) {
      if (cat !== 'All') {
        map[cat] = recipes.filter((r) => r.category === cat).length;
      }
    }
    return map;
  }, [recipes]);

  const recentlyAddedCount = useMemo(() => {
    const userCount = recipes.filter((r) => r.isUserCreated).length;
    return userCount > 0 ? userCount : Math.min(4, recipes.length);
  }, [recipes]);

  const filteredRecipes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = recipes.filter((recipe) => {
      const matchesCat =
        selectedCategory === 'All' || recipe.category === selectedCategory;
      const matchesQuery =
        !q ||
        recipe.title.toLowerCase().includes(q) ||
        recipe.category.toLowerCase().includes(q) ||
        recipe.description.toLowerCase().includes(q) ||
        recipe.ingredients.some((ing) =>
          (typeof ing === 'string' ? ing : `${ing.name} ${ing.quantity}`)
            .toLowerCase()
            .includes(q)
        );
      return matchesCat && matchesQuery;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'rating') return Number(b.rating) - Number(a.rating);
      if (sortBy === 'prepTime') return Number(a.prepTime) - Number(b.prepTime);
      return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    });
  }, [recipes, selectedCategory, searchQuery, sortBy]);

  const handleSelectCategory = (cat) => {
    setSelectedCategory(cat);
    if (cat === 'All') {
      setSearchParams({}, { replace: true });
    } else {
      setSearchParams({ category: cat }, { replace: true });
    }
  };

  const handleReset = () => {
    setSelectedCategory('All');
    setSortBy('recent');
    setSearchParams({}, { replace: true });
    onClearSearch?.();
  };

  const stats = [
    {
      label: 'Total Recipes',
      value: recipes.length,
      icon: UtensilsCrossed,
      iconBg: 'bg-[#203F63]/10 text-[#203F63]',
    },
    {
      label: 'Favorite Recipes',
      value: favorites.length,
      icon: Heart,
      iconBg: 'bg-[#B23A3A]/10 text-[#B23A3A]',
    },
    {
      label: 'Categories',
      value: RECIPE_CATEGORIES.length - 1,
      icon: FolderKanban,
      iconBg: 'bg-[#2D5B88]/10 text-[#2D5B88]',
    },
    {
      label: 'Recently Added',
      value: recentlyAddedCount,
      icon: Clock,
      iconBg: 'bg-[#2E8B65]/12 text-[#2E8B65]',
    },
  ];

  return (
    <div className="animate-fade-in space-y-6">
      {/* Welcome Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#DCE3ED] bg-white p-6 shadow-xs sm:flex-row sm:items-center">
        <div>
          <span className="inline-block rounded-md bg-[#203F63]/10 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-[#203F63] uppercase">
            RecipeBook Dashboard
          </span>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#26364A] sm:text-3xl">
            {pageTitle}
          </h1>
          <p className="mt-1 text-sm text-[#5C6F84]">{pageSubtitle}</p>
        </div>

        <Link
          to="/add-recipe"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#203F63] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#2D5B88]"
        >
          <Plus className="h-4 w-4" />
          Create New Recipe
        </Link>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, iconBg }) => (
          <div
            key={label}
            className="flex items-center justify-between rounded-xl border border-[#DCE3ED] bg-white p-4 shadow-xs"
          >
            <div>
              <p className="text-xs font-medium text-[#5C6F84]">{label}</p>
              <p className="mt-1 text-2xl font-bold text-[#26364A]">{value}</p>
            </div>
            <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${iconBg}`}>
              <Icon className="h-5 w-5" />
            </div>
          </div>
        ))}
      </div>

      {/* Filter & Sort Toolbar */}
      <div className="rounded-xl border border-[#DCE3ED] bg-white p-4 shadow-xs">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <CategoryFilter
            selectedCategory={selectedCategory}
            onSelectCategory={handleSelectCategory}
            counts={categoryCounts}
          />

          <div className="flex items-center gap-2 self-start lg:self-auto">
            <ArrowUpDown className="h-4 w-4 text-[#5C6F84]" />
            <label htmlFor="dashboard-sort" className="text-xs font-medium text-[#5C6F84]">
              Sort:
            </label>
            <select
              id="dashboard-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-lg border border-[#DCE3ED] bg-[#F4F6FA] px-3 py-1.5 text-xs font-semibold text-[#26364A] focus:border-[#2D5B88] focus:outline-none"
            >
              <option value="recent">Recently Added</option>
              <option value="rating">Highest Rated</option>
              <option value="prepTime">Shortest Prep Time</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between text-xs text-[#5C6F84]">
        <p>
          Showing <strong className="text-[#26364A]">{filteredRecipes.length}</strong>{' '}
          {filteredRecipes.length === 1 ? 'recipe' : 'recipes'}
          {selectedCategory !== 'All' && (
            <>
              {' '}
              in <strong className="text-[#203F63]">{selectedCategory}</strong>
            </>
          )}
          {searchQuery.trim() && (
            <>
              {' '}
              matching &ldquo;<strong className="text-[#203F63]">{searchQuery}</strong>&rdquo;
            </>
          )}
        </p>

        {(selectedCategory !== 'All' || searchQuery.trim()) && (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 font-semibold text-[#2D5B88] hover:underline"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Filters
          </button>
        )}
      </div>

      {/* Recipes Grid */}
      {filteredRecipes.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-white px-6 py-14 text-center">
          <UtensilsCrossed className="mx-auto h-10 w-10 text-[#5C6F84]" />
          <h2 className="mt-3 text-lg font-bold text-[#26364A]">No recipes found</h2>
          <p className="mt-1 text-xs text-[#5C6F84]">
            Try selecting a different category or clearing your search query.
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#203F63] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2D5B88]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Show All Recipes
          </button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filteredRecipes.map((recipe) => (
            <RecipeCard key={recipe.id} recipe={recipe} />
          ))}
        </div>
      )}
    </div>
  );
}
