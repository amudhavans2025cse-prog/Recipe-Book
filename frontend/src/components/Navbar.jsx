import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BookOpenCheck,
  ChevronDown,
  LogOut,
  Menu,
  Plus,
  Settings,
  User,
} from 'lucide-react';
import SearchBar from './SearchBar';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ searchQuery, onSearchChange, onOpenMobileMenu }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [profileOpen, setProfileOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    setProfileOpen(false);
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[#DCE3ED] bg-white">
      <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6">
        {/* Left: Mobile Sidebar Toggle + Brand */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#DCE3ED] text-[#26364A] transition hover:bg-[#F4F6FA] lg:hidden"
            aria-label="Open sidebar navigation"
          >
            <Menu className="h-5 w-5" />
          </button>

          <Link to="/dashboard" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#203F63] text-white shadow-xs">
              <BookOpenCheck className="h-5 w-5" />
            </div>
            <div className="leading-tight">
              <span className="block text-base font-bold tracking-tight text-[#203F63]">
                RecipeBook
              </span>
              <span className="hidden text-[11px] font-medium text-[#5C6F84] sm:block">
                Smart Recipe Workspace
              </span>
            </div>
          </Link>
        </div>

        {/* Center: Search Bar */}
        <div className="hidden max-w-md flex-1 md:block">
          <SearchBar
            value={searchQuery}
            onChange={(val) => {
              onSearchChange(val);
            }}
            onSubmit={() => navigate('/recipes')}
            placeholder="Search recipes by title, category, or ingredient..."
          />
        </div>

        {/* Right: Quick Action + User Profile */}
        <div className="flex items-center gap-3">
          <Link
            to="/add-recipe"
            className="hidden items-center gap-1.5 rounded-lg bg-[#203F63] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#2D5B88] sm:inline-flex"
          >
            <Plus className="h-4 w-4" />
            Add Recipe
          </Link>

          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setProfileOpen((prev) => !prev)}
              className="flex items-center gap-2 rounded-lg border border-[#DCE3ED] bg-[#F4F6FA] px-2.5 py-1.5 text-left transition hover:border-[#2D5B88]"
              aria-expanded={profileOpen}
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#203F63] text-xs font-semibold text-white">
                {user?.name ? user.name.charAt(0).toUpperCase() : <User className="h-4 w-4" />}
              </div>
              <div className="hidden leading-tight sm:block">
                <p className="text-xs font-semibold text-[#26364A]">
                  {user?.name || 'Chef User'}
                </p>
                <p className="text-[11px] text-[#5C6F84]">{user?.role || 'Home Chef'}</p>
              </div>
              <ChevronDown className="h-4 w-4 text-[#5C6F84]" />
            </button>

            {profileOpen && (
              <div className="absolute right-0 mt-2 w-56 rounded-xl border border-[#DCE3ED] bg-white p-1.5 shadow-lg">
                <div className="border-b border-[#EDF2F7] px-3 py-2">
                  <p className="truncate text-xs font-semibold text-[#26364A]">
                    {user?.name}
                  </p>
                  <p className="truncate text-[11px] text-[#5C6F84]">{user?.email}</p>
                </div>
                <Link
                  to="/settings"
                  onClick={() => setProfileOpen(false)}
                  className="mt-1 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-[#26364A] transition hover:bg-[#F4F6FA]"
                >
                  <Settings className="h-4 w-4 text-[#2D5B88]" />
                  Account &amp; AI Settings
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-[#B23A3A] transition hover:bg-red-50"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Search Bar */}
      <div className="border-t border-[#EDF2F7] px-4 py-2.5 md:hidden">
        <SearchBar
          value={searchQuery}
          onChange={onSearchChange}
          onSubmit={() => navigate('/recipes')}
          placeholder="Search recipes..."
        />
      </div>
    </header>
  );
}
