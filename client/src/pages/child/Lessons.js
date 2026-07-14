import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from 'react-query';
import { lessonService, progressService } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import { ClockIcon, CheckCircleIcon, PlayCircleIcon } from '@heroicons/react/24/outline';

const subjectEmoji = (s = '') => {
  const map = { math: '🔢', science: '🔬', english: '📝', history: '🏛️', art: '🎨' };
  return map[s.toLowerCase()] || '📚';
};

const ChildLessons = () => {
  const [statusFilter, setStatusFilter] = useState('all');
  const [subjectFilter, setSubjectFilter] = useState('all');

  const { data: lessons, isLoading: lessonsLoading } = useQuery(
    'child-lessons', () => lessonService.getAll(), { staleTime: 30000 }
  );
  const { data: progressData, isLoading: progressLoading } = useQuery(
    'child-progress', () => progressService.getByUser(), { staleTime: 30000 }
  );

  if (lessonsLoading || progressLoading) return <LoadingSpinner className="py-8" />;

  const lessonsList = lessons?.data?.lessons || [];
  const progressList = progressData?.data?.progress || [];

  const progressMap = progressList.reduce((acc, p) => {
    acc[p.lessonId._id] = p;
    return acc;
  }, {});

  const subjects = ['all', ...new Set(lessonsList.map(l => l.subject))];

  const filtered = lessonsList.filter(lesson => {
    const p = progressMap[lesson._id];
    const statusOk = statusFilter === 'all'
      || (statusFilter === 'completed' && p?.status === 'completed')
      || (statusFilter === 'in-progress' && p?.status === 'in-progress')
      || (statusFilter === 'not-started' && (!p || p.status === 'not-started'));
    const subjectOk = subjectFilter === 'all' || lesson.subject === subjectFilter;
    return statusOk && subjectOk;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-purple-600 mb-2">📚 My Learning Adventures</h1>
        <p className="text-gray-600">Choose a lesson and let's learn something amazing!</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-5 space-y-4">
        <div>
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Status</p>
          <div className="flex flex-wrap gap-2">
            {[
              { key: 'all', label: 'All', emoji: '📚' },
              { key: 'not-started', label: 'New', emoji: '✨' },
              { key: 'in-progress', label: 'In Progress', emoji: '🚀' },
              { key: 'completed', label: 'Completed', emoji: '✅' },
            ].map(tab => (
              <button key={tab.key} onClick={() => setStatusFilter(tab.key)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  statusFilter === tab.key
                    ? 'bg-purple-500 text-white shadow-md'
                    : 'bg-purple-50 text-purple-700 hover:bg-purple-100'
                }`}>
                {tab.emoji} {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Subject</p>
          <div className="flex flex-wrap gap-2">
            {subjects.map(s => (
              <button key={s} onClick={() => setSubjectFilter(s)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  subjectFilter === s
                    ? 'bg-pink-500 text-white shadow-md'
                    : 'bg-pink-50 text-pink-700 hover:bg-pink-100'
                }`}>
                {s === 'all' ? '🌐 All Subjects' : `${subjectEmoji(s)} ${s}`}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Count */}
      <p className="text-sm text-gray-500 font-medium">
        Showing <strong>{filtered.length}</strong> lesson{filtered.length !== 1 ? 's' : ''}
      </p>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 text-center py-16">
          <div className="text-6xl mb-4">🔍</div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">No lessons found</h3>
          <p className="text-gray-500">Try a different filter or ask your guardian to assign more lessons!</p>
          <button
            onClick={() => { setStatusFilter('all'); setSubjectFilter('all'); }}
            className="mt-4 px-5 py-2 bg-purple-100 text-purple-700 rounded-full text-sm font-semibold hover:bg-purple-200 transition-colors">
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map(lesson => (
            <LessonCard key={lesson._id} lesson={lesson} progress={progressMap[lesson._id]} />
          ))}
        </div>
      )}
    </div>
  );
};

const LessonCard = ({ lesson, progress }) => {
  const getDifficultyColor = (d) => ({
    beginner: 'bg-green-100 text-green-700 border-green-200',
    intermediate: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    advanced: 'bg-red-100 text-red-700 border-red-200',
  }[d] || 'bg-gray-100 text-gray-700 border-gray-200');

  const statusInfo = (() => {
    if (!progress || progress.status === 'not-started')
      return { icon: <PlayCircleIcon className="w-4 h-4" />, text: 'Start', color: 'text-blue-600 bg-blue-50 border-blue-200' };
    if (progress.status === 'in-progress') {
      const pct = progress.totalQuestions > 0
        ? Math.round((progress.correctAnswers / progress.totalQuestions) * 100) : 0;
      return { icon: <ClockIcon className="w-4 h-4" />, text: `${pct}%`, color: 'text-orange-600 bg-orange-50 border-orange-200' };
    }
    const pct = progress.totalQuestions > 0
      ? Math.round((progress.correctAnswers / progress.totalQuestions) * 100) : 100;
    return { icon: <CheckCircleIcon className="w-4 h-4" />, text: `✓ ${pct}%`, color: 'text-green-600 bg-green-50 border-green-200' };
  })();

  return (
    <Link to={`/lessons/${lesson._id}`}
      className="block bg-white rounded-3xl border-2 border-purple-100 shadow-sm hover:shadow-xl hover:border-purple-300 hover:-translate-y-1 transition-all duration-200">
      <div className="p-6">
        <div className="flex items-center justify-between mb-3">
          <span className="text-3xl">{subjectEmoji(lesson.subject)}</span>
          <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getDifficultyColor(lesson.difficulty)}`}>
            {lesson.difficulty}
          </span>
        </div>
        <h3 className="font-bold text-gray-900 mb-2 line-clamp-2">{lesson.title}</h3>
        <p className="text-sm text-gray-500 mb-4 line-clamp-2">{lesson.description}</p>

        {progress?.totalQuestions > 0 && (
          <div className="mb-4">
            <div className="w-full bg-gray-100 rounded-full h-2">
              <div className="h-2 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all"
                style={{ width: `${Math.round((progress.correctAnswers / progress.totalQuestions) * 100)}%` }} />
            </div>
          </div>
        )}

        <div className="flex items-center justify-between">
          <span className="flex items-center text-xs text-gray-400 gap-1">
            <ClockIcon className="w-3 h-3" /> {lesson.estimatedDuration}m
          </span>
          <span className={`flex items-center gap-1 px-2 py-1 rounded-full border text-xs font-semibold ${statusInfo.color}`}>
            {statusInfo.icon} {statusInfo.text}
          </span>
        </div>
      </div>
      <div className="px-6 pb-4">
        <span className="inline-block px-2 py-1 text-xs font-medium bg-purple-50 text-purple-700 rounded-full">
          {lesson.subject}
        </span>
      </div>
    </Link>
  );
};

export default ChildLessons;
