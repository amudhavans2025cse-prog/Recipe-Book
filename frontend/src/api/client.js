import { getStorageItem, STORAGE_KEYS } from '../utils/localStorage';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

export async function apiRequest(path, options = {}) {
  const token = getStorageItem(STORAGE_KEYS.AUTH_TOKEN, null);
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const err = new Error(data.error || 'Request failed');
    err.status = response.status;
    throw err;
  }
  return data;
}
