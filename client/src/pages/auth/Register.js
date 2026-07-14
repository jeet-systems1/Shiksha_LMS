import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import LoadingSpinner from '../../components/LoadingSpinner';

const EyeIcon = ({ open }) =>
  open ? (
    <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
    </svg>
  ) : (
    <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
    </svg>
  );

const PasswordStrength = ({ password }) => {
  const getStrength = () => {
    if (!password) return { score: 0, label: '', color: '' };
    let score = 0;
    if (password.length >= 6) score++;
    if (password.length >= 10) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    if (score <= 1) return { score, label: 'Weak', color: 'bg-red-400' };
    if (score <= 3) return { score, label: 'Fair', color: 'bg-yellow-400' };
    return { score, label: 'Strong', color: 'bg-green-500' };
  };
  const { score, label, color } = getStrength();
  if (!password) return null;
  return (
    <div className="mt-2">
      <div className="flex gap-1 mb-1">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className={`h-1.5 flex-1 rounded-full transition-all ${i <= score ? color : 'bg-gray-200'}`} />
        ))}
      </div>
      <p className={`text-xs font-medium ${score <= 1 ? 'text-red-500' : score <= 3 ? 'text-yellow-600' : 'text-green-600'}`}>
        {label} password
      </p>
    </div>
  );
};

const Register = () => {
  const [formData, setFormData] = useState({
    name: '', email: '', password: '', confirmPassword: '',
    role: 'guardian', guardianCode: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const { register } = useAuth();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: '' });
  };

  const validate = () => {
    const e = {};
    if (!formData.name.trim()) e.name = 'Name is required';
    if (!formData.email.trim()) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) e.email = 'Invalid email';
    if (!formData.password) e.password = 'Password is required';
    else if (formData.password.length < 6) e.password = 'Minimum 6 characters';
    if (formData.password !== formData.confirmPassword) e.confirmPassword = 'Passwords do not match';
    if (formData.role === 'child' && !formData.guardianCode.trim())
      e.guardianCode = 'Guardian code is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    const { confirmPassword, ...userData } = formData;
    const result = await register(userData);
    if (!result.success) setLoading(false);
  };

  const inputClass = (field) =>
    `w-full px-4 py-3 rounded-xl border ${errors[field] ? 'border-red-400 bg-red-50' : 'border-gray-200 bg-gray-50'} text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition`;

  return (
    <div className="min-h-screen flex font-guardian">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-5/12 relative items-center justify-center p-12 overflow-hidden">
        {/* Real photo */}
        <img
          src="https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=900&q=80"
          alt="kids studying together"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-purple-900/85 via-purple-800/75 to-pink-700/65" />

        <div className="relative z-10 text-white text-center">
          <div className="text-8xl mb-6 drop-shadow-2xl">🌱</div>
          <h2 className="text-4xl font-extrabold mb-4 drop-shadow-lg">Start your journey</h2>
          <p className="text-purple-100 text-lg max-w-xs mx-auto leading-relaxed">
            Create an account and unlock a world of stress-free, joyful learning.
          </p>
          <div className="mt-10 space-y-4 text-left">
            {[
              ['✅', 'Free forever — no credit card needed'],
              ['✅', 'Guardian code links students instantly'],
              ['✅', 'Track progress with beautiful dashboards'],
            ].map(([icon, text]) => (
              <div key={text} className="flex items-center gap-3 bg-white/15 backdrop-blur-sm rounded-xl px-4 py-3 border border-white/20">
                <span>{icon}</span>
                <span className="text-sm font-medium">{text}</span>
              </div>
            ))}
          </div>
          {/* Mini photo strip */}
          <div className="mt-8 flex gap-2 justify-center">
            {[
              'https://images.unsplash.com/photo-1588072432836-e10032774350?w=80&q=80',
              'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=80&q=80',
              'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=80&q=80',
            ].map((src, i) => (
              <img key={i} src={src} alt="student"
                className="w-14 h-14 rounded-full object-cover border-2 border-white/50 shadow-lg" />
            ))}
            <div className="w-14 h-14 rounded-full bg-white/20 backdrop-blur-sm border-2 border-white/50 flex items-center justify-center text-white text-xs font-bold">
              +1k
            </div>
          </div>
          <p className="text-purple-200 text-sm mt-3">Join 1,000+ learners</p>
        </div>
      </div>

      {/* Right form */}
      <div className="flex-1 flex items-center justify-center px-6 py-10 bg-gray-50 overflow-y-auto">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="lg:hidden text-center mb-6">
            <span className="text-5xl">🎓</span>
            <h1 className="text-2xl font-extrabold bg-gradient-to-r from-purple-600 to-pink-500 bg-clip-text text-transparent mt-2">
              Shiksha
            </h1>
          </div>

          <div className="bg-white rounded-3xl shadow-xl p-8 border border-gray-100">
            <h2 className="text-3xl font-extrabold text-gray-900 mb-1">Create account</h2>
            <p className="text-gray-500 mb-6">
              Already have one?{' '}
              <Link to="/login" className="text-purple-600 font-semibold hover:underline">Sign in</Link>
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Name */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Full Name</label>
                <input name="name" type="text" required value={formData.name}
                  onChange={handleChange} placeholder="Your full name"
                  className={inputClass('name')} />
                {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name}</p>}
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email Address</label>
                <input name="email" type="email" autoComplete="email" required
                  value={formData.email} onChange={handleChange}
                  placeholder="you@example.com" className={inputClass('email')} />
                {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email}</p>}
              </div>

              {/* Role selector */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">I am a…</label>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { val: 'guardian', icon: '👨‍🏫', label: 'Guardian', sub: 'Parent / Teacher' },
                    { val: 'child', icon: '🎒', label: 'Student', sub: 'Child / Learner' },
                  ].map((r) => (
                    <button
                      key={r.val}
                      type="button"
                      onClick={() => setFormData({ ...formData, role: r.val })}
                      className={`p-4 rounded-2xl border-2 text-left transition-all ${
                        formData.role === r.val
                          ? 'border-purple-500 bg-purple-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="text-2xl mb-1">{r.icon}</div>
                      <div className="font-bold text-gray-900 text-sm">{r.label}</div>
                      <div className="text-xs text-gray-500">{r.sub}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Guardian code (child only) */}
              {formData.role === 'child' && (
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                    Guardian Code
                  </label>
                  <input name="guardianCode" type="text" value={formData.guardianCode}
                    onChange={handleChange} placeholder="e.g. ABC123"
                    className={`${inputClass('guardianCode')} uppercase tracking-widest font-mono`} />
                  {errors.guardianCode
                    ? <p className="mt-1 text-xs text-red-500">{errors.guardianCode}</p>
                    : <p className="mt-1 text-xs text-gray-500">Ask your parent/teacher for their 6-character code.</p>
                  }
                </div>
              )}

              {/* Password */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Password</label>
                <div className="relative">
                  <input name="password" type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password" required value={formData.password}
                    onChange={handleChange} placeholder="Create a password"
                    className={`${inputClass('password')} pr-12`} />
                  <button type="button" onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-purple-600 transition-colors"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}>
                    <EyeIcon open={showPassword} />
                  </button>
                </div>
                <PasswordStrength password={formData.password} />
                {errors.password && <p className="mt-1 text-xs text-red-500">{errors.password}</p>}
              </div>

              {/* Confirm password */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Confirm Password</label>
                <div className="relative">
                  <input name="confirmPassword" type={showConfirm ? 'text' : 'password'}
                    autoComplete="new-password" required value={formData.confirmPassword}
                    onChange={handleChange} placeholder="Repeat your password"
                    className={`${inputClass('confirmPassword')} pr-12`} />
                  <button type="button" onClick={() => setShowConfirm(!showConfirm)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-purple-600 transition-colors"
                    aria-label={showConfirm ? 'Hide password' : 'Show password'}>
                    <EyeIcon open={showConfirm} />
                  </button>
                </div>
                {formData.confirmPassword && formData.password === formData.confirmPassword && (
                  <p className="mt-1 text-xs text-green-600 font-medium">✓ Passwords match</p>
                )}
                {errors.confirmPassword && <p className="mt-1 text-xs text-red-500">{errors.confirmPassword}</p>}
              </div>

              {/* Submit */}
              <button type="submit" disabled={loading}
                className="w-full py-3.5 px-4 bg-gradient-to-r from-purple-600 to-pink-500 text-white font-bold rounded-xl hover:opacity-90 transition-all shadow-lg hover:shadow-purple-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-2">
                {loading ? <LoadingSpinner size="sm" /> : 'Create Account 🚀'}
              </button>
            </form>
          </div>

          <p className="text-center mt-6 text-sm text-gray-400">
            <Link to="/" className="hover:text-purple-600 transition-colors">← Back to home</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
