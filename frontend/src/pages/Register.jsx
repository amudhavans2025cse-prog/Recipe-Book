import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { AlertCircle, BookOpenCheck, Lock, Mail, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (name.trim().length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    const result = await register({ name, email, password });
    if (!result.success) {
      setError(result.error);
      return;
    }

    setError('');
    navigate('/dashboard');
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F4F6FA] px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-[#DCE3ED] bg-white p-8 shadow-sm">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#203F63] text-white shadow-xs">
            <BookOpenCheck className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-[#203F63]">
            Create Account
          </h1>
          <p className="mt-1 text-sm text-[#5C6F84]">
            Join RecipeBook and organize your culinary collection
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
              htmlFor="register-name"
              className="mb-1.5 block text-xs font-semibold text-[#26364A]"
            >
              Full Name
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#5C6F84]" />
              <input
                id="register-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                className="w-full rounded-lg border border-[#DCE3ED] bg-[#F4F6FA] py-2.5 pr-3 pl-9 text-sm text-[#26364A] focus:border-[#2D5B88] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="register-email"
              className="mb-1.5 block text-xs font-semibold text-[#26364A]"
            >
              Email Address
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#5C6F84]" />
              <input
                id="register-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-lg border border-[#DCE3ED] bg-[#F4F6FA] py-2.5 pr-3 pl-9 text-sm text-[#26364A] focus:border-[#2D5B88] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="register-password"
              className="mb-1.5 block text-xs font-semibold text-[#26364A]"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#5C6F84]" />
              <input
                id="register-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full rounded-lg border border-[#DCE3ED] bg-[#F4F6FA] py-2.5 pr-3 pl-9 text-sm text-[#26364A] focus:border-[#2D5B88] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="register-confirm"
              className="mb-1.5 block text-xs font-semibold text-[#26364A]"
            >
              Confirm Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#5C6F84]" />
              <input
                id="register-confirm"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                className="w-full rounded-lg border border-[#DCE3ED] bg-[#F4F6FA] py-2.5 pr-3 pl-9 text-sm text-[#26364A] focus:border-[#2D5B88] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-[#203F63] py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#2D5B88]"
          >
            Create Account
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-[#5C6F84]">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-[#203F63] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
