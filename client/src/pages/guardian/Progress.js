import React, { useState } from 'react';
import { useQuery } from 'react-query';
import { useLocation } from 'react-router-dom';
import { userService, progressService, activityService } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import {
  ChartBarIcon,
  ClockIcon,
  TrophyIcon,
  UserIcon,
  CheckCircleIcon,
  BookOpenIcon
} from '@heroicons/react/24/outline';

// ── Helpers ──────────────────────────────────────────────────────────────────
const subjectEmoji = (s = '') => {
  const map = { math: '🔢', science: '🔬', english: '📝', history: '🏛️', art: '🎨' };
  return map[s.toLowerCase()] || '📚';
};

const statusColor = (s) => ({
  completed: 'bg-green-100 text-green-800 border-green-200',
  'in-progress': 'bg-yellow-100 text-yellow-800 border-yellow-200',
}[s] || 'bg-gray-100 text-gray-700 border-gray-200');

const statusIcon = (s) => ({ completed: '✅', 'in-progress': '🚀' }[s] || '📚');

// ── Stat Card ────────────────────────────────────────────────────────────────
const StatCard = ({ icon, bg, label, value, sub }) => (
  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
    <div className={`inline-flex p-2 rounded-xl ${bg} mb-3`}>{icon}</div>
    <p className="text-2xl font-extrabold text-gray-900">{value}</p>
    <p className="text-sm text-gray-500 mt-0.5">{label}</p>
    {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
  </div>
);

// ── Bar chart row ────────────────────────────────────────────────────────────
const BarRow = ({ label, value, max, unit = 'm', color = 'bg-purple-500' }) => {
  const pct = max > 0 ? Math.min((value / max) * 100, 100) : 0;
  return (
    <div className="flex items-center gap-3">
      <span className="text-sm text-gray-600 w-28 shrink-0 truncate">{label}</span>
      <div className="flex-1 bg-gray-100 rounded-full h-3">
        <div className={`h-3 rounded-full ${color} transition-all duration-500`}
          style={{ width: `${pct}%` }} />
      </div>
      <span className="text-sm font-bold text-gray-900 w-14 text-right shrink-0">
        {value}{unit}
      </span>
    </div>
  );
};

// ── Progress Card ────────────────────────────────────────────────────────────
const ProgressCard = ({ progress }) => {
  const accuracy = progress.totalQuestions > 0
    ? Math.round((progress.correctAnswers / progress.totalQuestions) * 100) : 0;

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{subjectEmoji(progress.lessonId?.subject)}</span>
          <div>
            <h4 className="font-bold text-gray-900">{progress.lessonId?.title}</h4>
            <p className="text-xs text-gray-500">{progress.lessonId?.subject}</p>
          </div>
        </div>
        <span className={`px-2 py-1 text-xs font-semibold rounded-full border ${statusColor(progress.status)}`}>
          {statusIcon(progress.status)} {progress.status.replace('-', ' ')}
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
        <div className="bg-gray-50 rounded-xl p-3 text-center">
          <p className="text-lg font-extrabold text-gray-900">
            {progress.correctAnswers}/{progress.totalQuestions}
          </p>
          <p className="text-xs text-gray-500">Score</p>
        </div>
        <div className="bg-gray-50 rounded-xl p-3 text-center">
          <p className={`text-lg font-extrabold ${
            accuracy >= 80 ? 'text-green-600' : accuracy >= 60 ? 'text-yellow-600' : 'text-red-500'
          }`}>{accuracy}%</p>
          <p className="text-xs text-gray-500">Accuracy</p>
        </div>
        <div className="bg-gray-50 rounded-xl p-3 text-center">
          <p className="text-lg font-extrabold text-gray-900">
            {Math.round(progress.timeSpent / 60)}m
          </p>
          <p className="text-xs text-gray-500">Time</p>
        </div>
        <div className="bg-gray-50 rounded-xl p-3 text-center">
          <p className="text-lg font-extrabold text-gray-900">{progress.attempts}</p>
          <p className="text-xs text-gray-500">Attempts</p>
        </div>
      </div>

      {/* Accuracy bar */}
      {progress.totalQuestions > 0 && (
        <div className="mt-4">
          <div className="w-full bg-gray-100 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all ${
                accuracy >= 80 ? 'bg-green-500' : accuracy >= 60 ? 'bg-yellow-500' : 'bg-red-400'
              }`}
              style={{ width: `${accuracy}%` }}
            />
          </div>
        </div>
      )}

      {progress.completedAt && (
        <p className="text-xs text-gray-400 mt-3">
          Completed {new Date(progress.completedAt).toLocaleDateString('en-IN', {
            day: 'numeric', month: 'short', year: 'numeric'
          })}
        </p>
      )}
    </div>
  );
};

// ── Main Progress Page ───────────────────────────────────────────────────────
const Progress = () => {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const defaultChild = params.get('child') || '';

  const [selectedChild, setSelectedChild] = useState(defaultChild);
  const [timeRange, setTimeRange] = useState('7d');

  const { data: children, isLoading: childrenLoading } = useQuery(
    'children', userService.getChildren, { staleTime: 30000 }
  );

  const { data: progressData, isLoading: progressLoading } = useQuery(
    ['child-progress-detail', selectedChild],
    () => progressService.getByUser(selectedChild),
    { enabled: !!selectedChild, staleTime: 30000 }
  );

  const { data: dashboardData, isLoading: dashboardLoading } = useQuery(
    ['child-dashboard-detail', selectedChild],
    () => progressService.getDashboard(selectedChild),
    { enabled: !!selectedChild, staleTime: 30000 }
  );

  const { data: analyticsData, isLoading: analyticsLoading } = useQuery(
    ['child-analytics-detail', selectedChild, timeRange],
    () => activityService.getAnalytics(selectedChild, { period: timeRange }),
    { enabled: !!selectedChild, staleTime: 30000 }
  );

  const childrenList = children?.data?.children || [];
  const progressList = progressData?.data?.progress || [];
  const summary = dashboardData?.data?.summary || {};
  const analytics = analyticsData?.data || {};

  const accuracy = summary.totalQuestions > 0
    ? Math.round((summary.totalCorrectAnswers / summary.totalQuestions) * 100) : 0;

  const selectedChildName = childrenList.find(c => c._id === selectedChild)?.name || '';

  if (childrenLoading) return <LoadingSpinner className="py-8" />;

  return (
    <div className="space-y-6">

      {/* ── Header ── */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Progress Tracking</h1>
        <p className="text-gray-500 text-sm mt-1">
          Monitor each student's learning journey in detail.
        </p>
      </div>

      {/* ── Filters ── */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Select Student
            </label>
            <select className="input" value={selectedChild}
              onChange={e => setSelectedChild(e.target.value)}>
              <option value="">Choose a student…</option>
              {childrenList.map(child => (
                <option key={child._id} value={child._id}>{child.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Time Range
            </label>
            <select className="input" value={timeRange}
              onChange={e => setTimeRange(e.target.value)}>
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
            </select>
          </div>
        </div>
      </div>

      {/* ── No child selected ── */}
      {!selectedChild ? (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm text-center py-16">
          <UserIcon className="w-16 h-16 text-gray-200 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-gray-900 mb-2">Select a Student</h3>
          <p className="text-gray-500 text-sm">
            Choose a student from the dropdown above to see their progress.
          </p>
        </div>
      ) : (
        <>
          {/* ── Student header ── */}
          <div className="flex items-center gap-3 bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl border border-purple-100 p-4">
            <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center shadow-md">
              <span className="text-white font-extrabold text-xl">
                {selectedChildName.charAt(0).toUpperCase()}
              </span>
            </div>
            <div>
              <h2 className="font-bold text-gray-900 text-lg">{selectedChildName}</h2>
              <p className="text-sm text-gray-500">Student progress report</p>
            </div>
          </div>

          {/* ── Summary stats ── */}
          {(progressLoading || dashboardLoading) ? (
            <LoadingSpinner className="py-4" />
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard
                icon={<BookOpenIcon className="w-5 h-5 text-blue-600" />}
                bg="bg-blue-50"
                label="Lessons Started"
                value={summary.totalLessons || 0}
              />
              <StatCard
                icon={<CheckCircleIcon className="w-5 h-5 text-green-600" />}
                bg="bg-green-50"
                label="Completed"
                value={summary.completedLessons || 0}
                sub={summary.totalLessons > 0
                  ? `${Math.round((summary.completedLessons / summary.totalLessons) * 100)}% completion rate`
                  : undefined}
              />
              <StatCard
                icon={<ClockIcon className="w-5 h-5 text-purple-600" />}
                bg="bg-purple-50"
                label="Total Time"
                value={`${Math.round((summary.totalTimeSpent || 0) / 60)}m`}
              />
              <StatCard
                icon={<TrophyIcon className="w-5 h-5 text-yellow-600" />}
                bg="bg-yellow-50"
                label="Accuracy"
                value={summary.totalQuestions > 0 ? `${accuracy}%` : '—'}
                sub={summary.totalQuestions > 0
                  ? `${summary.totalCorrectAnswers}/${summary.totalQuestions} correct`
                  : 'No questions answered yet'}
              />
            </div>
          )}

          {/* ── Lesson progress list ── */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <ChartBarIcon className="w-5 h-5 text-purple-600" />
              Lesson-by-Lesson Progress
            </h2>

            {progressLoading ? (
              <LoadingSpinner className="py-4" />
            ) : progressList.length === 0 ? (
              <div className="text-center py-10">
                <div className="text-5xl mb-3">📭</div>
                <h3 className="font-semibold text-gray-900 mb-1">No progress yet</h3>
                <p className="text-gray-500 text-sm">
                  {selectedChildName} hasn't started any lessons yet.
                  Make sure lessons are assigned to them!
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {progressList.map(p => (
                  <ProgressCard key={p._id} progress={p} />
                ))}
              </div>
            )}
          </div>

          {/* ── Analytics charts ── */}
          {analyticsLoading ? (
            <LoadingSpinner className="py-4" />
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

              {/* Daily time */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <ClockIcon className="w-5 h-5 text-blue-600" />
                  Daily Learning Time
                </h3>
                {analytics.dailyTime?.length > 0 ? (
                  <div className="space-y-3">
                    {analytics.dailyTime.map(day => (
                      <BarRow
                        key={day._id}
                        label={new Date(day._id).toLocaleDateString('en-IN', {
                          day: 'numeric', month: 'short'
                        })}
                        value={Math.round(day.totalTime / 60)}
                        max={Math.max(...analytics.dailyTime.map(d => d.totalTime / 60))}
                        color="bg-blue-500"
                      />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-400">
                    <ClockIcon className="w-10 h-10 mx-auto mb-2 opacity-40" />
                    <p className="text-sm">No activity in this period</p>
                  </div>
                )}
              </div>

              {/* Subject time */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <BookOpenIcon className="w-5 h-5 text-green-600" />
                  Time by Subject
                </h3>
                {analytics.subjectTime?.length > 0 ? (
                  <div className="space-y-3">
                    {analytics.subjectTime.map(s => (
                      <BarRow
                        key={s._id}
                        label={`${subjectEmoji(s._id)} ${s._id}`}
                        value={Math.round(s.totalTime / 60)}
                        max={Math.max(...analytics.subjectTime.map(x => x.totalTime / 60))}
                        color="bg-green-500"
                      />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-400">
                    <BookOpenIcon className="w-10 h-10 mx-auto mb-2 opacity-40" />
                    <p className="text-sm">No subject data available</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Progress;
