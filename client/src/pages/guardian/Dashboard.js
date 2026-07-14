import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from 'react-query';
import { progressService, userService, lessonService } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import LoadingSpinner from '../../components/LoadingSpinner';
import AddChildModal from '../../components/guardian/AddChildModal';
import toast from 'react-hot-toast';
import {
  BookOpenIcon,
  UserGroupIcon,
  ChartBarIcon,
  PlusIcon,
  ClockIcon,
  CheckCircleIcon,
  ArrowTrendingUpIcon
} from '@heroicons/react/24/outline';

// ── Mini accuracy bar ────────────────────────────────────────────────────────
const AccuracyBar = ({ value }) => (
  <div className="w-full bg-gray-100 rounded-full h-2 mt-1">
    <div
      className={`h-2 rounded-full transition-all ${
        value >= 80 ? 'bg-green-500' : value >= 60 ? 'bg-yellow-500' : 'bg-red-400'
      }`}
      style={{ width: `${value}%` }}
    />
  </div>
);

// ── Main Dashboard ───────────────────────────────────────────────────────────
const Dashboard = () => {
  const { user } = useAuth();

  const { data: children, isLoading: childrenLoading } = useQuery(
    'children', userService.getChildren, { staleTime: 30000 }
  );
  const childrenList = children?.data?.children || [];

  const { data: dashboardData, isLoading: dashboardLoading } = useQuery(
    'guardian-dashboard', () => progressService.getDashboard(), { staleTime: 30000 }
  );

  const { data: lessonsData } = useQuery(
    'lessons', () => lessonService.getAll(), { staleTime: 30000 }
  );

  if (childrenLoading || dashboardLoading) return <LoadingSpinner className="py-8" />;

  const summary = dashboardData?.data?.summary || {};
  const totalLessons = lessonsData?.data?.lessons?.length || 0;

  const copyCode = () => {
    navigator.clipboard.writeText(user.guardianCode);
    toast.success('Guardian code copied! 📋');
  };

  return (
    <div className="space-y-6">

      {/* ── Welcome header ── */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Welcome back, {user?.name?.split(' ')[0]}! 👋
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            Here's what's happening with your learners today.
          </p>
        </div>
        <Link to="/lessons/create"
          className="btn-primary flex items-center gap-2 shadow-md hover:shadow-lg transition-shadow">
          <PlusIcon className="w-4 h-4" />
          Create Lesson
        </Link>
      </div>

      {/* ── Guardian Code Card ── */}
      {user?.guardianCode && (
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-purple-600 to-pink-500 p-6 shadow-xl">
          <div className="absolute -top-8 -right-8 w-40 h-40 bg-white opacity-10 rounded-full" />
          <div className="absolute -bottom-6 -left-6 w-28 h-28 bg-white opacity-10 rounded-full" />
          <div className="relative z-10 flex items-center justify-between flex-wrap gap-4">
            <div>
              <p className="text-purple-100 text-sm font-medium mb-1">Your Guardian Code</p>
              <div className="flex items-center gap-3">
                <span className="text-4xl font-extrabold text-white tracking-[0.2em] font-mono">
                  {user.guardianCode}
                </span>
                <button onClick={copyCode}
                  className="px-4 py-2 bg-white/20 hover:bg-white/30 text-white text-sm font-semibold rounded-xl border border-white/30 transition-all backdrop-blur-sm">
                  Copy 📋
                </button>
              </div>
              <p className="text-purple-100 text-xs mt-2">
                Share this code with students so they can register and link to your account
              </p>
            </div>
            <div className="text-6xl">🔑</div>
          </div>
        </div>
      )}

      {/* ── Stats row ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={<BookOpenIcon className="w-6 h-6 text-blue-600" />}
          bg="bg-blue-50"
          label="My Lessons"
          value={totalLessons}
        />
        <StatCard
          icon={<UserGroupIcon className="w-6 h-6 text-green-600" />}
          bg="bg-green-50"
          label="Students"
          value={childrenList.length}
        />
        <StatCard
          icon={<CheckCircleIcon className="w-6 h-6 text-purple-600" />}
          bg="bg-purple-50"
          label="Completions"
          value={summary.completedLessons || 0}
        />
        <StatCard
          icon={<ArrowTrendingUpIcon className="w-6 h-6 text-orange-600" />}
          bg="bg-orange-50"
          label="Avg Accuracy"
          value={
            summary.totalQuestions > 0
              ? `${Math.round((summary.totalCorrectAnswers / summary.totalQuestions) * 100)}%`
              : '—'
          }
        />
      </div>

      {/* ── Children overview ── */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-gray-900">Students Overview</h2>
          <Link to="/progress"
            className="text-purple-600 hover:text-purple-700 text-sm font-semibold">
            View All Progress →
          </Link>
        </div>

        {childrenList.length === 0 ? (
          <div className="text-center py-10">
            <UserGroupIcon className="w-14 h-14 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No Students Yet</h3>
            <p className="text-gray-500 mb-5 text-sm">
              Add students or share your guardian code so they can register.
            </p>
            <AddChildModal />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {childrenList.map(child => (
              <ChildCard key={child._id} child={child} />
            ))}
            {/* Add more button */}
            <div className="flex items-center justify-center border-2 border-dashed border-gray-200 rounded-2xl p-6 hover:border-purple-300 transition-colors min-h-[160px]">
              <AddChildModal />
            </div>
          </div>
        )}
      </div>

      {/* ── Quick actions ── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <QuickAction
          to="/lessons/create"
          icon="✏️"
          title="Create Lesson"
          desc="Add new content and questions"
          color="from-purple-500 to-pink-500"
        />
        <QuickAction
          to="/lessons"
          icon="📚"
          title="Manage Lessons"
          desc="Edit, assign, or delete lessons"
          color="from-blue-500 to-cyan-500"
        />
        <QuickAction
          to="/progress"
          icon="📊"
          title="View Progress"
          desc="Track each student's journey"
          color="from-green-500 to-emerald-500"
        />
      </div>
    </div>
  );
};

// ── Stat Card ────────────────────────────────────────────────────────────────
const StatCard = ({ icon, bg, label, value }) => (
  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
    <div className={`inline-flex p-2 rounded-xl ${bg} mb-3`}>{icon}</div>
    <p className="text-2xl font-extrabold text-gray-900">{value}</p>
    <p className="text-sm text-gray-500 mt-0.5">{label}</p>
  </div>
);

// ── Quick Action Card ────────────────────────────────────────────────────────
const QuickAction = ({ to, icon, title, desc, color }) => (
  <Link to={to}
    className={`relative overflow-hidden rounded-2xl bg-gradient-to-r ${color} p-5 text-white hover:opacity-95 hover:-translate-y-0.5 transition-all shadow-md hover:shadow-lg`}>
    <div className="absolute -top-4 -right-4 w-20 h-20 bg-white opacity-10 rounded-full" />
    <div className="text-3xl mb-3">{icon}</div>
    <h3 className="font-bold text-lg">{title}</h3>
    <p className="text-white/80 text-sm mt-1">{desc}</p>
  </Link>
);

// ── Child Card ───────────────────────────────────────────────────────────────
const ChildCard = ({ child }) => {
  const { data: childProgress } = useQuery(
    ['child-progress-summary', child._id],
    () => progressService.getDashboard(child._id),
    { staleTime: 60000 }
  );

  const p = childProgress?.data?.summary || {};
  const accuracy = p.totalQuestions > 0
    ? Math.round((p.totalCorrectAnswers / p.totalQuestions) * 100) : 0;
  const timeMin = Math.round((p.totalTimeSpent || 0) / 60);

  return (
    <div className="bg-gray-50 rounded-2xl border border-gray-100 p-5 hover:shadow-md transition-shadow">
      {/* Avatar + name */}
      <div className="flex items-center gap-3 mb-4">
        <div className="w-11 h-11 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center shadow-md">
          <span className="text-white font-extrabold text-lg">
            {child.name.charAt(0).toUpperCase()}
          </span>
        </div>
        <div className="min-w-0">
          <h3 className="font-bold text-gray-900 truncate">{child.name}</h3>
          <p className="text-xs text-gray-500 truncate">{child.email}</p>
        </div>
      </div>

      {/* Stats */}
      <div className="space-y-3">
        <div className="flex justify-between text-sm">
          <span className="text-gray-500 flex items-center gap-1">
            <CheckCircleIcon className="w-4 h-4" /> Completed
          </span>
          <span className="font-bold text-gray-900">{p.completedLessons || 0}</span>
        </div>

        <div className="flex justify-between text-sm">
          <span className="text-gray-500 flex items-center gap-1">
            <ClockIcon className="w-4 h-4" /> Time
          </span>
          <span className="font-bold text-gray-900">{timeMin}m</span>
        </div>

        <div>
          <div className="flex justify-between text-sm mb-1">
            <span className="text-gray-500 flex items-center gap-1">
              <ChartBarIcon className="w-4 h-4" /> Accuracy
            </span>
            <span className={`font-bold ${
              accuracy >= 80 ? 'text-green-600' : accuracy >= 60 ? 'text-yellow-600' : 'text-red-500'
            }`}>{p.totalQuestions > 0 ? `${accuracy}%` : '—'}</span>
          </div>
          {p.totalQuestions > 0 && <AccuracyBar value={accuracy} />}
        </div>
      </div>

      <Link to={`/progress?child=${child._id}`}
        className="mt-4 block text-center text-sm text-purple-600 hover:text-purple-700 font-semibold py-2 bg-purple-50 rounded-xl hover:bg-purple-100 transition-colors">
        View Full Progress →
      </Link>
    </div>
  );
};

export default Dashboard;
