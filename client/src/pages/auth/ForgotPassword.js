import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { authService } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import toast from 'react-hot-toast';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    try {
      await authService.forgotPassword(email);
      setSent(true);
      toast.success('Reset instructions sent!');
    } catch (err) {
      // Show success even on error to prevent email enumeration
      setSent(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center px-6 font-guardian">
      {/* Background image */}
      <img
        src="https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=1400&q=80"
        alt="studying"
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-br from-purple-900/80 via-indigo-900/70 to-pink-900/60" />

      <div className="relative z-10 w-full max-w-md">
        <div className="text-center mb-8">
          <span className="text-6xl drop-shadow-2xl">🔐</span>
          <h1 className="text-3xl font-extrabold text-white mt-4 mb-2 drop-shadow-lg">Forgot password?</h1>
          <p className="text-purple-200">No worries — we'll send you reset instructions.</p>
        </div>

        <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-white/20">
          {sent ? (
            <div className="text-center py-4">
              <div className="text-6xl mb-4">📧</div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Check your email</h3>
              <p className="text-gray-500 mb-6">
                If an account exists for <strong>{email}</strong>, we've sent password reset instructions.
              </p>
              <p className="text-sm text-gray-400 mb-6">
                Didn't receive it? Check your spam folder or try again.
              </p>
              <button
                onClick={() => setSent(false)}
                className="text-purple-600 font-semibold hover:underline text-sm"
              >
                Try a different email
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Email address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-gradient-to-r from-purple-600 to-pink-500 text-white font-bold rounded-xl hover:opacity-90 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? <LoadingSpinner size="sm" /> : 'Send Reset Link →'}
              </button>
            </form>
          )}
        </div>

        <div className="text-center mt-6 space-y-2">
          <Link to="/login" className="block text-sm text-white font-semibold hover:text-purple-200 transition-colors">
            ← Back to Sign In
          </Link>
          <Link to="/" className="block text-sm text-purple-300 hover:text-white transition-colors">
            Back to home
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
