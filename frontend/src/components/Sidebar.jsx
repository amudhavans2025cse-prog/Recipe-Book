import { NavLink, useNavigate } from 'react-router-dom';
import {
  FolderKanban,
  Heart,
  LayoutDashboard,
  LogOut,
  PlusCircle,
  Settings,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useRecipes } from '../context/RecipeContext';

export default function Sidebar({ mobileOpen, onCloseMobile }) {
  const { favorites, recipes } = useRecipes();
  const { logout } = useAuth();
  const navigate = useNavigate();

  const navLinks = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/recipes', label: 'All Recipes', icon: UtensilsCrossed, count: recipes.length },
    { to: '/favorites', label: 'My Favorites', icon: Heart, count: favorites.length },
    { to: '/categories', label: 'Categories', icon: FolderKanban },
    { to: '/add-recipe', label: 'Add Recipe', icon: PlusCircle },
    { to: '/settings', label: 'Settings', icon: Settings },
  ];

  const handleLogout = () => {
    onCloseMobile?.();
    logout();
    navigate('/login');
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white px-3 py-5">
      <div>
        <div className="mb-3 flex items-center justify-between px-3">
          <span className="text-[11px] font-semibold tracking-wider text-[#5C6F84] uppercase">
            Navigation
          </span>
          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              className="rounded-lg p-1 text-[#5C6F84] hover:bg-[#F4F6FA] lg:hidden"
              aria-label="Close sidebar"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <nav className="space-y-1" aria-label="Sidebar navigation">
          {navLinks.map(({ to, label, icon: Icon, count }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => onCloseMobile?.()}
              className={({ isActive }) =>
                `flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-[#203F63] text-white shadow-xs'
                    : 'text-[#26364A] hover:bg-[#F4F6FA] hover:text-[#203F63]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className="flex items-center gap-3">
                    <Icon
                      className={`h-4 w-4 ${isActive ? 'text-white' : 'text-[#2D5B88]'}`}
                    />
                    {label}
                  </span>
                  {typeof count === 'number' && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-[#EDF2F7] text-[#26364A]'
                      }`}
                    >
                      {count}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="border-t border-[#EDF2F7] pt-4">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-[#B23A3A] transition hover:bg-red-50"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-[#DCE3ED] bg-white lg:block">
        <div className="sticky top-16 h-[calc(100vh-4rem)]">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#203F63]/40 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 h-full w-68 border-r border-[#DCE3ED] bg-white shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
