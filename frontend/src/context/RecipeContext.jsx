import { createContext, useContext, useEffect, useState } from 'react';
import { apiRequest } from '../api/client';
import { SAMPLE_RECIPES } from '../data/recipes';
import { getStorageItem, setStorageItem, STORAGE_KEYS } from '../utils/localStorage';
import { useAuth } from './AuthContext';

const RecipeContext = createContext(null);

export function RecipeProvider({ children }) {
  const { isAuthenticated } = useAuth();

  const [recipes, setRecipes] = useState(() => {
    const stored = getStorageItem(STORAGE_KEYS.RECIPES, null);
    if (Array.isArray(stored) && stored.length > 0) {
      return stored;
    }
    return SAMPLE_RECIPES;
  });

  const [favorites, setFavorites] = useState(() =>
    getStorageItem(STORAGE_KEYS.FAVORITES, [
      'chicken-biryani',
      'paneer-butter-masala',
      'chocolate-cake',
    ])
  );

  const [geminiApiKey, setGeminiApiKey] = useState(() =>
    getStorageItem(STORAGE_KEYS.GEMINI_KEY, '')
  );

  const [toast, setToast] = useState(null);

  useEffect(() => {
    setStorageItem(STORAGE_KEYS.RECIPES, recipes);
  }, [recipes]);

  useEffect(() => {
    setStorageItem(STORAGE_KEYS.FAVORITES, favorites);
  }, [favorites]);

  useEffect(() => {
    setStorageItem(STORAGE_KEYS.GEMINI_KEY, geminiApiKey);
  }, [geminiApiKey]);

  // Sync recipes & user favorites from backend API when available
  useEffect(() => {
    let active = true;

    async function syncFromBackend() {
      try {
        const recipesRes = await apiRequest('/recipes');
        if (active && Array.isArray(recipesRes.recipes) && recipesRes.recipes.length > 0) {
          setRecipes(recipesRes.recipes);
        }
        if (isAuthenticated) {
          const favRes = await apiRequest('/favorites');
          if (active && Array.isArray(favRes.favorites)) {
            setFavorites(favRes.favorites);
          }
        }
      } catch {
        // Fallback smoothly to LocalStorage data when backend is not running
      }
    }

    syncFromBackend();
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  const showNotification = (message, type = 'success') => {
    setToast({ id: Date.now(), message, type });
  };

  const addRecipe = async (newRecipeData) => {
    try {
      const data = await apiRequest('/recipes', {
        method: 'POST',
        body: JSON.stringify(newRecipeData),
      });
      setRecipes((prev) => [data.recipe, ...prev]);
      showNotification(`"${data.recipe.title}" has been saved to your RecipeBook.`);
      return data.recipe;
    } catch {
      const fallbackRecipe = {
        ...newRecipeData,
        id: `recipe-${Date.now()}`,
        rating: 5.0,
        isUserCreated: true,
        createdAt: new Date().toISOString(),
        nutrition: newRecipeData.nutrition || {
          calories: 380,
          protein: '14g',
          carbs: '44g',
          fat: '14g',
          fiber: '4g',
        },
        reviews: [],
      };
      setRecipes((prev) => [fallbackRecipe, ...prev]);
      showNotification(`"${fallbackRecipe.title}" has been saved to your RecipeBook.`);
      return fallbackRecipe;
    }
  };

  const updateRecipe = async (id, updatedFields) => {
    const exists = recipes.some((r) => r.id === id);
    if (!exists) {
      showNotification('Recipe not found.', 'error');
      return false;
    }

    setRecipes((prev) =>
      prev.map((recipe) => (recipe.id === id ? { ...recipe, ...updatedFields } : recipe))
    );

    try {
      await apiRequest(`/recipes/${id}`, {
        method: 'PUT',
        body: JSON.stringify(updatedFields),
      });
    } catch {
      // Keep local update if backend is offline
    }

    showNotification(`"${updatedFields.title || 'Recipe'}" updated successfully.`);
    return true;
  };

  const deleteRecipe = async (id) => {
    const target = recipes.find((r) => r.id === id);
    if (!target) {
      showNotification('Recipe not found.', 'error');
      return false;
    }

    setRecipes((prev) => prev.filter((r) => r.id !== id));
    setFavorites((prev) => prev.filter((favId) => favId !== id));

    try {
      await apiRequest(`/recipes/${id}`, { method: 'DELETE' });
    } catch {
      // Keep local deletion if backend is offline
    }

    showNotification(`"${target.title}" has been deleted.`, 'info');
    return true;
  };

  const toggleFavorite = async (id) => {
    const target = recipes.find((r) => r.id === id);
    const title = target ? target.title : 'Recipe';

    setFavorites((prev) => {
      const exists = prev.includes(id);
      if (exists) {
        showNotification(`Removed "${title}" from Favorites.`, 'info');
        return prev.filter((favId) => favId !== id);
      }
      showNotification(`Added "${title}" to Favorites.`);
      return [...prev, id];
    });

    try {
      const data = await apiRequest(`/favorites/${id}/toggle`, { method: 'POST' });
      if (Array.isArray(data.favorites)) {
        setFavorites(data.favorites);
      }
    } catch {
      // Keep local favorite toggle if backend is offline
    }
  };

  const isFavorite = (id) => favorites.includes(id);

  const addReview = async (recipeId, { author, rating, comment }) => {
    const review = {
      id: `rev-${Date.now()}`,
      author: author.trim(),
      rating: Number(rating),
      comment: comment.trim(),
      date: new Date().toISOString().split('T')[0],
    };

    setRecipes((prev) =>
      prev.map((recipe) => {
        if (recipe.id !== recipeId) return recipe;
        const updatedReviews = [review, ...(recipe.reviews || [])];
        const avgRating = Number(
          (
            updatedReviews.reduce((acc, item) => acc + Number(item.rating), 0) /
            updatedReviews.length
          ).toFixed(1)
        );
        return {
          ...recipe,
          reviews: updatedReviews,
          rating: avgRating,
        };
      })
    );

    try {
      await apiRequest(`/recipes/${recipeId}/reviews`, {
        method: 'POST',
        body: JSON.stringify({ author, rating, comment }),
      });
    } catch {
      // Keep local review if backend is offline
    }

    showNotification('Your review has been published.');
  };

  const resetSampleRecipes = async () => {
    try {
      const data = await apiRequest('/recipes/reset', { method: 'POST' });
      if (Array.isArray(data.recipes)) setRecipes(data.recipes);
      if (Array.isArray(data.favorites)) setFavorites(data.favorites);
    } catch {
      setRecipes(SAMPLE_RECIPES);
      setFavorites(['chicken-biryani', 'paneer-butter-masala', 'chocolate-cake']);
    }
    showNotification('Sample recipes and favorites restored to defaults.', 'info');
  };

  const getRecipeById = (id) => recipes.find((r) => r.id === id) || null;
  const favoriteRecipes = recipes.filter((r) => favorites.includes(r.id));

  return (
    <RecipeContext.Provider
      value={{
        recipes,
        favorites,
        favoriteRecipes,
        geminiApiKey,
        setGeminiApiKey,
        toast,
        dismissToast: () => setToast(null),
        showNotification,
        addRecipe,
        updateRecipe,
        deleteRecipe,
        toggleFavorite,
        isFavorite,
        addReview,
        resetSampleRecipes,
        getRecipeById,
      }}
    >
      {children}
    </RecipeContext.Provider>
  );
}

export function useRecipes() {
  const ctx = useContext(RecipeContext);
  if (!ctx) {
    throw new Error('useRecipes must be used inside a RecipeProvider');
  }
  return ctx;
}
