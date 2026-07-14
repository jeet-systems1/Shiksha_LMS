import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { HomeIcon, BookOpenIcon } from '@heroicons/react/24/outline';
import { HomeIcon as HomeSolid, BookOpenIcon as BookSolid } from '@heroicons/react/24/solid';

const navigation = [
  { name: 'Home', href: '/', emoji: '🏠', Icon: HomeIcon, IconSolid: HomeSolid },
  { name: 'My Lessons', href: '/lessons', emoji: '📚', Icon: BookOpenIcon, IconSolid: BookSolid },
];

const ChildLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const location = useLocation();

  const isActive = (path) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 child-theme pb-20 lg:pb-0">

      {/* ── Desktop / tablet header ── */}
      <header className="bg-white shadow-sm border-b-4 border-purple-200 sticky top-0 z-30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            {/* Logo */}
            <div className="flex items-center gap-2">
              <span className="text-2xl">🌟</span>
              <span className="font-extrabold text-lg bg-gradient-to-r from-purple-600 to-pink-500 bg-clip-text text-transparent">
                Learning Adventure
              </span>
            </div>

            {/* Desktop nav */}
            <nav className="hidden sm:flex items-center gap-1">
              {navigation.map(item => (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                    isActive(item.href)
                      ? 'bg-purple-100 text-purple-700'
                      : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <span>{item.emoji}</span>
                  {item.name}
                </Link>
              ))}
            </nav>

            {/* User */}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-sm">
                  <span className="text-white text-sm font-bold">
                    {user?.name?.charAt(0)?.toUpperCase()}
                  </span>
                </div>
                <span className="hidden sm:block text-sm font-semibold text-gray-700">
                  Hi, {user?.name?.split(' ')[0]}! 👋
                </span>
              </div>
              <button
                onClick={logout}
                className="text-xs text-gray-400 hover:text-red-500 transition-colors px-2 py-1 rounded-lg hover:bg-red-50"
              >
                Sign out
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* ── Main content ── */}
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
        {children}
      </main>

      {/* ── Mobile bottom navigation ── */}
      <nav className="sm:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-gray-200 shadow-lg">
        <div className="flex">
          {navigation.map(item => {
            const active = isActive(item.href);
            const Icon = active ? item.IconSolid : item.Icon;
            return (
              <Link
                key={item.name}
                to={item.href}
                className={`flex-1 flex flex-col items-center justify-center py-3 gap-1 transition-colors ${
                  active ? 'text-purple-600' : 'text-gray-400 hover:text-gray-600'
                }`}
              >
                <Icon className="w-6 h-6" />
                <span className="text-xs font-semibold">{item.name}</span>
                {active && (
                  <div className="absolute bottom-0 w-8 h-1 bg-purple-500 rounded-t-full" />
                )}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
};

export default ChildLayout;
