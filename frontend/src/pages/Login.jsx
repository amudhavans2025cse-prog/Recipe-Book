import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { AlertCircle, BookOpenCheck, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedEmail = email.trim();

    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!password || password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    const result = await login({ email: trimmedEmail, password });
    if (!result.success) {
      setError(result.error);
      return;
    }

    setError('');
    navigate('/dashboard');
  };

  const fillDemoAccount = () => {
    setEmail('chef@recipebook.app');
    setPassword('password123');
    setError('');
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F4F6FA] px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-[#DCE3ED] bg-white p-8 shadow-sm">
        {/* Brand Header */}
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#203F63] text-white shadow-xs">
            <BookOpenCheck className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-[#203F63]">
            RecipeBook
          </h1>
          <p className="mt-1 text-sm text-[#5C6F84]">
            Sign in to manage your smart recipe workspace
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#B23A3A]/30 bg-red-50 px-3.5 py-3 text-xs font-medium text-[#B23A3A]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="login-email"
              className="mb-1.5 block text-xs font-semibold text-[#26364A]"
            >
              Email Address
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#5C6F84]" />
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="chef@recipebook.app"
                className="w-full rounded-lg border border-[#DCE3ED] bg-[#F4F6FA] py-2.5 pr-3 pl-9 text-sm text-[#26364A] focus:border-[#2D5B88] focus:bg-white focus:ring-2 focus:ring-[#2D5B88]/15 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="mb-1.5 block text-xs font-semibold text-[#26364A]"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#5C6F84]" />
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-lg border border-[#DCE3ED] bg-[#F4F6FA] py-2.5 pr-10 pl-9 text-sm text-[#26364A] focus:border-[#2D5B88] focus:bg-white focus:ring-2 focus:ring-[#2D5B88]/15 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute top-1/2 right-3 -translate-y-1/2 text-[#5C6F84] hover:text-[#26364A]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-[#203F63] py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#2D5B88]"
          >
            Login
          </button>
        </form>

        <div className="mt-4 rounded-xl border border-[#DCE3ED] bg-[#F4F6FA] p-3 text-center">
          <p className="text-[11px] text-[#5C6F84]">
            Demo Account: <strong className="text-[#26364A]">chef@recipebook.app</strong> /{' '}
            <strong className="text-[#26364A]">password123</strong>
          </p>
          <button
            type="button"
            onClick={fillDemoAccount}
            className="mt-1.5 text-xs font-semibold text-[#2D5B88] hover:underline"
          >
            Fill Demo Credentials
          </button>
        </div>

        <p className="mt-6 text-center text-xs text-[#5C6F84]">
          Don&apos;t have an account?{' '}
          <Link to="/register" className="font-semibold text-[#203F63] hover:underline">
            Create a new account
          </Link>
        </p>
      </div>
    </div>
  );
}
