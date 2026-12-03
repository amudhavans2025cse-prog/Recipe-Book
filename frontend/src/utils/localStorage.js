export const STORAGE_KEYS = {
  USERS: 'recipebook_users',
  CURRENT_USER: 'recipebook_current_user',
  AUTH_TOKEN: 'recipebook_auth_token',
  RECIPES: 'recipebook_recipes',
  FAVORITES: 'recipebook_favorites',
  GEMINI_KEY: 'recipebook_gemini_api_key',
};

export function getStorageItem(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function setStorageItem(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function removeStorageItem(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    // Ignore storage errors
  }
}
