import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { KeyRound, LogOut, RotateCcw, Save, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useRecipes } from '../context/RecipeContext';

export default function Settings() {
  const { user, updateProfile, logout } = useAuth();
  const {
    recipes,
    favorites,
    geminiApiKey,
    setGeminiApiKey,
    resetSampleRecipes,
    showNotification,
  } = useRecipes();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || '');
  const [role, setRole] = useState(user?.role || 'Home Chef');
  const [apiKeyInput, setApiKeyInput] = useState(geminiApiKey || '');
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSaveProfile = (e) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      showNotification('Name must be at least 2 characters.', 'error');
      return;
    }
    updateProfile({ name, role });
    showNotification('Profile settings saved.');
  };

  const handleSaveApiKey = (e) => {
    e.preventDefault();
    setGeminiApiKey(apiKeyInput.trim());
    showNotification(
      apiKeyInput.trim()
        ? 'Gemini API key saved for Smart Recipe Assistant.'
        : 'Gemini API key cleared. Using built-in Smart Assistant.'
    );
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="animate-fade-in mx-auto max-w-3xl space-y-6">
      <div className="rounded-xl border border-[#DCE3ED] bg-white p-6 shadow-xs">
        <span className="text-xs font-semibold tracking-wide text-[#2D5B88] uppercase">
          Workspace Preferences
        </span>
        <h1 className="mt-1 text-2xl font-bold text-[#26364A]">Settings</h1>
        <p className="mt-1 text-sm text-[#5C6F84]">
          Update your chef profile, configure optional Gemini AI integration, and manage
          local storage data.
        </p>
      </div>

      {/* Profile Settings */}
      <form
        onSubmit={handleSaveProfile}
        className="space-y-4 rounded-xl border border-[#DCE3ED] bg-white p-6 shadow-xs"
      >
        <div className="flex items-center gap-2 border-b border-[#EDF2F7] pb-3">
          <User className="h-4 w-4 text-[#203F63]" />
          <h2 className="text-base font-bold text-[#26364A]">Profile Information</h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="settings-name"
              className="mb-1.5 block text-xs font-semibold text-[#26364A]"
            >
              Display Name
            </label>
            <input
              id="settings-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-[#DCE3ED] bg-[#F4F6FA] px-3.5 py-2 text-sm text-[#26364A] focus:border-[#2D5B88] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="settings-role"
              className="mb-1.5 block text-xs font-semibold text-[#26364A]"
            >
              Kitchen Role
            </label>
            <input
              id="settings-role"
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full rounded-lg border border-[#DCE3ED] bg-[#F4F6FA] px-3.5 py-2 text-sm text-[#26364A] focus:border-[#2D5B88] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-[#5C6F84]">
            Signed-in Email
          </label>
          <p className="text-sm font-medium text-[#26364A]">{user?.email}</p>
        </div>

        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-lg bg-[#203F63] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2D5B88]"
        >
          <Save className="h-3.5 w-3.5" />
          Save Profile
        </button>
      </form>

      {/* Optional Gemini AI Configuration */}
      <form
        onSubmit={handleSaveApiKey}
        className="space-y-4 rounded-xl border border-[#DCE3ED] bg-white p-6 shadow-xs"
      >
        <div className="flex items-center gap-2 border-b border-[#EDF2F7] pb-3">
          <KeyRound className="h-4 w-4 text-[#203F63]" />
          <h2 className="text-base font-bold text-[#26364A]">
            Smart Recipe Assistant (Optional Gemini API)
          </h2>
        </div>

        <p className="text-xs leading-relaxed text-[#5C6F84]">
          Add a Gemini API key to power live AI answers in the Recipe Details assistant
          panel. If left empty or unavailable, RecipeBook automatically uses its
          built-in smart culinary response engine.
        </p>

        <input
          type="password"
          value={apiKeyInput}
          onChange={(e) => setApiKeyInput(e.target.value)}
          placeholder="AIza... (optional)"
          className="w-full rounded-lg border border-[#DCE3ED] bg-[#F4F6FA] px-3.5 py-2 text-sm text-[#26364A] focus:border-[#2D5B88] focus:bg-white focus:outline-none"
        />

        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-lg bg-[#2D5B88] px-4 py-2 text-xs font-semibold text-white hover:bg-[#203F63]"
        >
          <Save className="h-3.5 w-3.5" />
          Save Assistant Key
        </button>
      </form>

      {/* Data & Session Management */}
      <div className="space-y-4 rounded-xl border border-[#DCE3ED] bg-white p-6 shadow-xs">
        <h2 className="border-b border-[#EDF2F7] pb-3 text-base font-bold text-[#26364A]">
          Local Storage &amp; Account Session
        </h2>

        <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-[#5C6F84]">
          <div>
            <p className="font-semibold text-[#26364A]">
              Stored Recipes: {recipes.length} • Saved Favorites: {favorites.length}
            </p>
            <p className="mt-0.5">
              Restore the original sample dataset if you want a clean slate.
            </p>
          </div>

          {confirmReset ? (
            <div className="flex items-center gap-2 rounded-lg border border-[#B77B22]/30 bg-amber-50 px-3 py-1.5">
              <span className="font-semibold text-[#B77B22]">Reset all recipes?</span>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded bg-white px-2.5 py-1 font-medium text-[#26364A]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  resetSampleRecipes();
                  setConfirmReset(false);
                }}
                className="rounded bg-[#B77B22] px-2.5 py-1 font-semibold text-white"
              >
                Confirm
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE3ED] bg-[#F4F6FA] px-3.5 py-2 text-xs font-semibold text-[#26364A] hover:bg-[#EDF2F7]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Sample Data
            </button>
          )}
        </div>

        <div className="border-t border-[#EDF2F7] pt-4">
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-lg bg-[#B23A3A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#962d2d]"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out of RecipeBook
          </button>
        </div>
      </div>
    </div>
  );
}
