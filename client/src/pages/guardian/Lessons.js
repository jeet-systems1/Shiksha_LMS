import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { lessonService } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import toast from 'react-hot-toast';
import {
  PlusIcon,
  PencilIcon,
  TrashIcon,
  EyeIcon
} from '@heroicons/react/24/outline';

const Lessons = () => {
  const [filter, setFilter] = useState({ subject: '', difficulty: '' });
  const queryClient = useQueryClient();

  const { data: lessons, isLoading } = useQuery(
    ['lessons', filter],
    () => lessonService.getAll(filter)
  );

  const deleteMutation = useMutation(lessonService.delete, {
    onSuccess: () => {
      queryClient.invalidateQueries('lessons');
      toast.success('Lesson deleted successfully');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to delete lesson');
    }
  });

  const handleDelete = async (id, title) => {
    if (window.confirm(`Are you sure you want to delete "${title}"?`)) {
      deleteMutation.mutate(id);
    }
  };

  if (isLoading) {
    return <LoadingSpinner className="py-8" />;
  }

  const lessonsList = lessons?.data?.lessons || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Manage Lessons</h1>
        <Link to="/lessons/create" className="btn-primary flex items-center">
          <PlusIcon className="w-4 h-4 mr-2" />
          Create Lesson
        </Link>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Subject
            </label>
            <select
              className="input"
              value={filter.subject}
              onChange={(e) => setFilter({ ...filter, subject: e.target.value })}
            >
              <option value="">All Subjects</option>
              <option value="Math">Math</option>
              <option value="Science">Science</option>
              <option value="English">English</option>
              <option value="History">History</option>
              <option value="Art">Art</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Difficulty
            </label>
            <select
              className="input"
              value={filter.difficulty}
              onChange={(e) => setFilter({ ...filter, difficulty: e.target.value })}
            >
              <option value="">All Levels</option>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>
        </div>
      </div>

      {/* Lessons List */}
      {lessonsList.length === 0 ? (
        <div className="card text-center py-12">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <PlusIcon className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Lessons Yet</h3>
          <p className="text-gray-600 mb-4">
            Create your first lesson to get started with teaching.
          </p>
          <Link to="/lessons/create" className="btn-primary">
            Create Your First Lesson
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {lessonsList.map((lesson) => (
            <LessonCard
              key={lesson._id}
              lesson={lesson}
              onDelete={handleDelete}
              isDeleting={deleteMutation.isLoading}
            />
          ))}
        </div>
      )}
    </div>
  );
};

const LessonCard = ({ lesson, onDelete, isDeleting }) => {
  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'beginner': return 'bg-green-100 text-green-800';
      case 'intermediate': return 'bg-yellow-100 text-yellow-800';
      case 'advanced': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="card hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h3 className="font-semibold text-gray-900 mb-1">{lesson.title}</h3>
          <p className="text-sm text-gray-600 line-clamp-2">{lesson.description}</p>
        </div>
      </div>

      <div className="flex items-center gap-2 mb-4">
        <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded">
          {lesson.subject}
        </span>
        <span className={`px-2 py-1 text-xs font-medium rounded ${getDifficultyColor(lesson.difficulty)}`}>
          {lesson.difficulty}
        </span>
      </div>

      <div className="text-sm text-gray-600 mb-4">
        <p>Duration: {lesson.estimatedDuration} minutes</p>
        <p>Assigned to: {lesson.assignedTo?.length || 0} children</p>
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-gray-200">
        <Link
          to={`/lessons/${lesson._id}`}
          className="flex items-center text-sm text-gray-600 hover:text-gray-900"
        >
          <EyeIcon className="w-4 h-4 mr-1" />
          View
        </Link>
        
        <div className="flex items-center space-x-2">
          <Link
            to={`/lessons/${lesson._id}/edit`}
            className="flex items-center text-sm text-primary-600 hover:text-primary-700"
          >
            <PencilIcon className="w-4 h-4 mr-1" />
            Edit
          </Link>
          
          <button
            onClick={() => onDelete(lesson._id, lesson.title)}
            disabled={isDeleting}
            className="flex items-center text-sm text-red-600 hover:text-red-700 disabled:opacity-50"
          >
            <TrashIcon className="w-4 h-4 mr-1" />
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};

export default Lessons;