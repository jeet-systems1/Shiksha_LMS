import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from 'react-query';
import { progressService, lessonService, activityService } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import LoadingSpinner from '../../components/LoadingSpinner';
import { ClockIcon, FireIcon, TrophyIcon } from '@heroicons/react/24/outline';

// ── Streak calculator ────────────────────────────────────────────────────────
const calcStreak = (activities) => {
  if (!activities?.length) return 0;
  const days = [...new Set(
    activities.map(a => new Date(a.createdAt).toDateString())
  )].sort((a, b) => new Date(b) - new Date(a));

  let streak = 0;
  let check = new Date();
  check.setHours(0, 0, 0, 0);

  for (const day of days) {
    const d = new Date(day);
    d.setHours(0, 0, 0, 0);
    const diff = Math.round((check - d) / 86400000);
    if (diff === 0 || diff === 1) {
      streak++;
      check = d;
    } else break;
  }
  return streak;
};

// ── Daily Goal Ring ──────────────────────────────────────────────────────────
const DailyGoalRing = ({ todayMinutes, goalMinutes }) => {
  const pct = Math.min((todayMinutes / goalMinutes) * 100, 100);
  const r = 40;
  const circ = 2 * Math.PI * r;
  const dash = (pct / 100) * circ;

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-28 h-28">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r={r} fill="none" stroke="#e5e7eb" strokeWidth="10" />
          <circle
            cx="50" cy="50" r={r} fill="none"
            stroke="url(#goalGrad)" strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={`${dash} ${circ}`}
            style={{ transition: 'stroke-dasharray 0.6s ease' }}
          />
          <defs>
            <linearGradient id="goalGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#7c3aed" />
              <stop offset="100%" stopColor="#ec4899" />
            </linearGradient>
          </defs>
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xl font-extrabold text-gray-900">{todayMinutes}m</span>
          <span className="text-xs text-gray-500">/ {goalMinutes}m</span>
        </div>
      </div>
      <p className="mt-2 text-sm font-semibold text-gray-700">Today's Goal</p>
      <div className="w-full bg-gray-100 rounded-full h-1.5 mt-1">
        <div
          className="h-1.5 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className="text-xs text-gray-500 mt-1">
        {pct >= 100 ? '🎉 Goal reached!' : `${Math.round(pct)}% done`}
      </p>
    </div>
  );
};

// ── Subject emoji helper ─────────────────────────────────────────────────────
const subjectEmoji = (s = '') => {
  const map = { math: '🔢', science: '🔬', english: '📝', history: '🏛️', art: '🎨' };
  return map[s.toLowerCase()] || '📚';
};

// ── Main Dashboard ───────────────────────────────────────────────────────────
const ChildDashboard = () => {
  const { user } = useAuth();
  const goalMinutes = user?.dailyGoal || 30;

  const { data: dashboardData, isLoading: dashboardLoading } = useQuery(
    'child-dashboard',
    () => progressService.getDashboard(),
    { staleTime: 30000 }
  );

  const { data: lessons, isLoading: lessonsLoading } = useQuery(
    'child-lessons',
    () => lessonService.getAll(),
    { staleTime: 30000 }
  );

  const { data: activitiesData } = useQuery(
    'child-activities',
    () => activityService.getByUser('', { limit: 50 }),
    { staleTime: 60000 }
  );

  if (dashboardLoading || lessonsLoading) return <LoadingSpinner className="py-8" />;

  const summary = dashboardData?.data?.summary || {};
  const recentActivities = dashboardData?.data?.recentActivities || [];
  const lessonsList = lessons?.data?.lessons || [];
  const allActivities = activitiesData?.data?.activities || [];

  // Today's time in minutes
  const todayStr = new Date().toDateString();
  const todaySeconds = allActivities
    .filter(a => new Date(a.createdAt).toDateString() === todayStr && a.duration > 0)
    .reduce((sum, a) => sum + a.duration, 0);
  const todayMinutes = Math.round(todaySeconds / 60);

  // Streak
  const streak = calcStreak(allActivities);

  // Accuracy
  const accuracy = summary.totalQuestions > 0
    ? Math.round((summary.totalCorrectAnswers / summary.totalQuestions) * 100)
    : 0;

  // Encouragement message
  const getEncouragement = () => {
    if (streak >= 7) return `🔥 ${streak}-day streak! You're on fire!`;
    if (streak >= 3) return `⚡ ${streak} days in a row! Keep it up!`;
    if (summary.completedLessons > 0) return `🎯 ${summary.completedLessons} lessons done! Amazing!`;
    return '🌱 Every expert was once a beginner. Start today!';
  };

  return (
    <div className="space-y-8">
      {/* Welcome banner */}
      <div className="relative overflow-hidden bg-gradient-to-r from-purple-600 via-pink-500 to-red-400 rounded-3xl p-8 shadow-2xl">
        <div className="absolute -top-10 -right-10 w-48 h-48 bg-white opacity-10 rounded-full" />
        <div className="absolute -bottom-8 -left-8 w-36 h-36 bg-white opacity-10 rounded-full" />
        <div className="relative z-10 flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-white mb-1">
              Hey, {user?.name?.split(' ')[0]}! 👋
            </h1>
            <p className="text-purple-100 text-lg">{getEncouragement()}</p>
          </div>
          <div className="bg-white/20 backdrop-blur-sm rounded-2xl px-6 py-4 text-center border border-white/30">
            <div className="text-4xl font-extrabold text-white">{streak}</div>
            <div className="text-purple-100 text-sm font-medium flex items-center gap-1">
              <FireIcon className="w-4 h-4" /> Day Streak
            </div>
          </div>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Daily goal ring */}
        <div className="col-span-2 lg:col-span-1 bg-white rounded-3xl shadow-sm border border-gray-100 p-6 flex items-center justify-center">
          <DailyGoalRing todayMinutes={todayMinutes} goalMinutes={goalMinutes} />
        </div>

        <div className="bg-gradient-to-br from-green-50 to-emerald-100 rounded-3xl p-6 border border-green-200 shadow-sm">
          <div className="text-4xl mb-2">🎯</div>
          <p className="text-3xl font-extrabold text-green-800">{summary.completedLessons || 0}</p>
          <p className="text-sm font-medium text-green-700 mt-1">Lessons Done</p>
        </div>

        <div className="bg-gradient-to-br from-blue-50 to-cyan-100 rounded-3xl p-6 border border-blue-200 shadow-sm">
          <div className="text-4xl mb-2">⏰</div>
          <p className="text-3xl font-extrabold text-blue-800">
            {Math.round((summary.totalTimeSpent || 0) / 60)}m
          </p>
          <p className="text-sm font-medium text-blue-700 mt-1">Total Time</p>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-pink-100 rounded-3xl p-6 border border-purple-200 shadow-sm">
          <div className="text-4xl mb-2">🏆</div>
          <p className="text-3xl font-extrabold text-purple-800">{accuracy}%</p>
          <p className="text-sm font-medium text-purple-700 mt-1">Accuracy</p>
        </div>
      </div>

      {/* Lessons section */}
      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <span className="text-2xl">📚</span> Your Lessons
          </h2>
          <Link to="/lessons" className="text-purple-600 hover:text-purple-700 font-semibold text-sm">
            See All →
          </Link>
        </div>

        {lessonsList.length === 0 ? (
          <div className="text-center py-10">
            <div className="text-6xl mb-4">📖</div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">No Lessons Yet!</h3>
            <p className="text-gray-500">Ask your guardian to assign some fun lessons! 🌟</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {lessonsList.slice(0, 3).map(lesson => (
              <LessonCard key={lesson._id} lesson={lesson} />
            ))}
          </div>
        )}
      </div>

      {/* Subject breakdown */}
      {lessonsList.length > 0 && (
        <SubjectBreakdown lessons={lessonsList} />
      )}

      {/* Recent activity */}
      {recentActivities.length > 0 && (
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <span className="text-2xl">🏃</span> Recent Activity
          </h2>
          <div className="space-y-3">
            {recentActivities.slice(0, 5).map((activity, i) => (
              <div key={i} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                <span className="text-2xl">
                  {activity.activityType === 'lesson-complete' ? '✅' : '📖'}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-900 truncate">
                    {activity.activityType === 'lesson-complete' ? 'Completed' : 'Started'}:{' '}
                    {activity.lessonId?.title}
                  </p>
                  <p className="text-xs text-gray-500">
                    {new Date(activity.createdAt).toLocaleDateString('en-IN', {
                      day: 'numeric', month: 'short', year: 'numeric'
                    })}
                  </p>
                </div>
                {activity.duration > 0 && (
                  <span className="text-xs text-gray-500 flex items-center gap-1 shrink-0">
                    <ClockIcon className="w-3 h-3" />
                    {Math.round(activity.duration / 60)}m
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// ── Subject Breakdown ────────────────────────────────────────────────────────
const SubjectBreakdown = ({ lessons }) => {
  const counts = lessons.reduce((acc, l) => {
    acc[l.subject] = (acc[l.subject] || 0) + 1;
    return acc;
  }, {});
  const total = lessons.length;

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6">
      <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
        <TrophyIcon className="w-6 h-6 text-yellow-500" /> Subjects
      </h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {Object.entries(counts).map(([subject, count]) => (
          <div key={subject}
            className="flex items-center gap-3 p-3 bg-gray-50 rounded-2xl border border-gray-100">
            <span className="text-2xl">{subjectEmoji(subject)}</span>
            <div>
              <p className="font-bold text-gray-900 text-sm">{subject}</p>
              <p className="text-xs text-gray-500">{count} lesson{count > 1 ? 's' : ''}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ── Lesson Card ──────────────────────────────────────────────────────────────
const LessonCard = ({ lesson }) => (
  <Link to={`/lessons/${lesson._id}`}
    className="block p-4 bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-200 rounded-2xl hover:border-purple-400 hover:shadow-lg transition-all duration-200 transform hover:scale-105">
    <div className="flex items-center justify-between mb-2">
      <span className="text-2xl">{subjectEmoji(lesson.subject)}</span>
      <span className="text-xs px-2 py-1 bg-purple-100 text-purple-700 rounded-full font-medium">
        {lesson.subject}
      </span>
    </div>
    <h3 className="font-bold text-gray-900 mb-1 line-clamp-2 text-sm">{lesson.title}</h3>
    <p className="text-xs text-gray-500 line-clamp-2 mb-3">{lesson.description}</p>
    <div className="flex items-center text-xs text-gray-400">
      <ClockIcon className="w-3 h-3 mr-1" />
      {lesson.estimatedDuration}m
    </div>
  </Link>
);

export default ChildDashboard;
