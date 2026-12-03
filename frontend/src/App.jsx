import { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import { AuthProvider, useAuth } from './context/AuthContext';
import { RecipeProvider, useRecipes } from './context/RecipeContext';
import AddRecipe from './pages/AddRecipe';
import Categories from './pages/Categories';
import Dashboard from './pages/Dashboard';
import Favorites from './pages/Favorites';
import Login from './pages/Login';
import RecipeDetails from './pages/RecipeDetails';
import Register from './pages/Register';
import Settings from './pages/Settings';

function ToastBanner() {
  const { toast, dismissToast } = useRecipes();
  if (!toast) return null;

  const toneStyles = {
    success: 'border-[#2E8B65]/40 bg-white text-[#2E8B65]',
    error: 'border-[#B23A3A]/40 bg-white text-[#B23A3A]',
    info: 'border-[#203F63]/30 bg-white text-[#203F63]',
  };

  const Icon =
    toast.type === 'error'
      ? AlertCircle
      : toast.type === 'info'
        ? Info
        : CheckCircle2;

  return (
    <div className="fixed right-4 bottom-5 z-50 max-w-sm">
      <div
        role="status"
        className={`animate-toast flex items-center gap-3 rounded-xl border px-4 py-3 shadow-lg ${
          toneStyles[toast.type] || toneStyles.success
        }`}
      >
        <Icon className="h-4 w-4 shrink-0" />
        <p className="text-xs font-semibold text-[#26364A]">{toast.message}</p>
        <button
          type="button"
          onClick={dismissToast}
          aria-label="Dismiss notification"
          className="ml-1 rounded p-0.5 text-[#5C6F84] hover:text-[#26364A]"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

function ProtectedShell({ children, searchQuery, onSearchChange }) {
  const { isAuthenticated } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen bg-[#F4F6FA] text-[#26364A]">
      <Navbar
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        onOpenMobileMenu={() => setMobileMenuOpen(true)}
      />
      <div className="flex">
        <Sidebar
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />
        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}

function AppRoutes() {
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedShell
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
            >
              <Dashboard
                searchQuery={searchQuery}
                onClearSearch={() => setSearchQuery('')}
              />
            </ProtectedShell>
          }
        />

        <Route
          path="/recipes"
          element={
            <ProtectedShell
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
            >
              <Dashboard
                searchQuery={searchQuery}
                onClearSearch={() => setSearchQuery('')}
                pageTitle="All Recipes"
                pageSubtitle="Browse, search, and filter every dish stored in your RecipeBook."
              />
            </ProtectedShell>
          }
        />

        <Route
          path="/recipes/:id"
          element={
            <ProtectedShell
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
            >
              <RecipeDetails />
            </ProtectedShell>
          }
        />

        <Route
          path="/favorites"
          element={
            <ProtectedShell
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
            >
              <Favorites />
            </ProtectedShell>
          }
        />

        <Route
          path="/categories"
          element={
            <ProtectedShell
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
            >
              <Categories />
            </ProtectedShell>
          }
        />

        <Route
          path="/add-recipe"
          element={
            <ProtectedShell
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
            >
              <AddRecipe />
            </ProtectedShell>
          }
        />

        <Route
          path="/edit-recipe/:id"
          element={
            <ProtectedShell
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
            >
              <AddRecipe />
            </ProtectedShell>
          }
        />

        <Route
          path="/settings"
          element={
            <ProtectedShell
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
            >
              <Settings />
            </ProtectedShell>
          }
        />

        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
      <ToastBanner />
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <RecipeProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </RecipeProvider>
    </AuthProvider>
  );
}
