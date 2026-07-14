import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { lessonService, progressService, activityService } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import toast from 'react-hot-toast';
import { 
  ClockIcon, 
  CheckCircleIcon,
  ArrowLeftIcon
} from '@heroicons/react/24/outline';

// ── YouTube embed helper ─────────────────────────────────────────────────────
const getYouTubeId = (url) => {
  const match = url.match(/(?:v=|youtu\.be\/|embed\/)([^&\n?#]+)/);
  return match ? match[1] : null;
};

const VideoEmbed = ({ url }) => {
  const ytId = getYouTubeId(url);
  if (ytId) {
    return (
      <div className="aspect-video rounded-2xl overflow-hidden shadow-xl">
        <iframe
          src={`https://www.youtube.com/embed/${ytId}`}
          title="Lesson video"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="w-full h-full"
        />
      </div>
    );
  }
  // Fallback for non-YouTube links
  return (
    <div className="aspect-video bg-gradient-to-br from-gray-100 to-gray-200 rounded-2xl flex items-center justify-center shadow-inner">
      <div className="text-center">
        <div className="text-5xl mb-4">🎬</div>
        <p className="text-gray-600 mb-4">External video</p>
        <a href={url} target="_blank" rel="noopener noreferrer"
          className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-full font-bold hover:opacity-90 transition-all shadow-lg">
          Open Video →
        </a>
      </div>
    </div>
  );
};

const LessonView = () => {
  const { id } = useParams();
  const [startTime, setStartTime] = useState(null);
  const queryClient = useQueryClient();

  const { data: lessonData, isLoading } = useQuery(
    ['lesson', id],
    () => lessonService.getById(id)
  );

  const updateProgressMutation = useMutation(
    (data) => progressService.updateLesson(id, data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['lesson', id]);
        queryClient.invalidateQueries('child-progress');
        queryClient.invalidateQueries('child-dashboard');
        queryClient.invalidateQueries('child-activities');
      }
    }
  );

  const logActivityMutation = useMutation(activityService.log);

  // Log lesson start only once
  useEffect(() => {
    if (lessonData && !startTime) {
      const now = new Date();
      setStartTime(now);
      
      logActivityMutation.mutate({
        lessonId: id,
        activityType: 'lesson-start',
        startTime: now.toISOString()
      });

      updateProgressMutation.mutate({ status: 'in-progress' });
    }
  }, [lessonData]);

  // Log session end when component unmounts
  useEffect(() => {
    return () => {
      if (startTime) {
        const endTime = new Date();
        const timeSpent = Math.floor((endTime - startTime) / 1000);
        
        logActivityMutation.mutate({
          lessonId: id,
          activityType: 'session-end',
          startTime: startTime.toISOString(),
          endTime: endTime.toISOString()
        });

        updateProgressMutation.mutate({ timeSpent });
      }
    };
  }, [startTime]);

  if (isLoading) {
    return <LoadingSpinner className="py-8" />;
  }

  const lesson = lessonData?.data?.lesson;
  const questions = lessonData?.data?.questions || [];
  const progress = lessonData?.data?.progress;

  if (!lesson) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-bold text-gray-900 mb-2">Lesson not found</h2>
        <Link to="/lessons" className="text-purple-600 hover:text-purple-700">
          ← Back to lessons
        </Link>
      </div>
    );
  }

  const getSubjectEmoji = (subject) => {
    switch (subject.toLowerCase()) {
      case 'math': return '🔢';
      case 'science': return '🔬';
      case 'english': return '📝';
      case 'history': return '🏛️';
      case 'art': return '🎨';
      default: return '📚';
    }
  };

  const isCompleted = progress?.status === 'completed';
  const hasQuestions = questions.length > 0;

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-8">
      {/* Animated Header with gradient */}
      <div className="relative overflow-hidden bg-gradient-to-r from-purple-600 via-pink-500 to-red-500 rounded-3xl p-8 shadow-2xl">
        <div className="absolute inset-0 bg-white opacity-10 animate-pulse"></div>
        <div className="relative z-10 flex items-center justify-between">
          <Link 
            to="/lessons" 
            className="flex items-center text-white hover:text-purple-100 font-semibold transition-all transform hover:scale-105"
          >
            <ArrowLeftIcon className="w-5 h-5 mr-2" />
            Back to Lessons
          </Link>
          
          {isCompleted && (
            <div className="flex items-center bg-white bg-opacity-20 backdrop-blur-lg rounded-full px-5 py-2 shadow-lg">
              <CheckCircleIcon className="w-6 h-6 mr-2 text-white animate-bounce" />
              <span className="font-bold text-white text-lg">Completed! 🎉</span>
            </div>
          )}
        </div>
      </div>

      {/* Lesson Header Card - Enhanced */}
      <div className="relative bg-white rounded-3xl shadow-xl overflow-hidden border-4 border-purple-200 transform hover:scale-[1.02] transition-transform duration-300">
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-purple-200 to-pink-200 rounded-full -mr-32 -mt-32 opacity-50"></div>
        <div className="relative z-10 p-8">
          <div className="flex items-start space-x-6 mb-6">
            <div className="text-7xl animate-bounce">{getSubjectEmoji(lesson.subject)}</div>
            <div className="flex-1">
              <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600 mb-3 leading-tight">
                {lesson.title}
              </h1>
              <p className="text-xl text-gray-700 leading-relaxed">{lesson.description}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center bg-gradient-to-r from-blue-100 to-cyan-100 text-blue-700 px-5 py-3 rounded-2xl shadow-md">
              <ClockIcon className="w-6 h-6 mr-2" />
              <span className="font-bold text-lg">{lesson.estimatedDuration} min</span>
            </div>
            <span className="px-5 py-3 bg-gradient-to-r from-purple-100 to-pink-100 text-purple-700 rounded-2xl font-bold text-lg shadow-md">
              📚 {lesson.subject}
            </span>
            <span className="px-5 py-3 bg-gradient-to-r from-green-100 to-emerald-100 text-green-700 rounded-2xl font-bold text-lg shadow-md capitalize">
              ⭐ {lesson.difficulty}
            </span>
          </div>
        </div>
      </div>

      {/* Video Content - Enhanced */}
      {lesson.videoUrl && (lesson.contentType === 'video' || lesson.contentType === 'mixed') && (
        <div className="bg-white rounded-3xl shadow-xl p-8 border-4 border-pink-200">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
            <span className="text-4xl mr-3 animate-pulse">🎥</span>
            Watch & Learn
          </h2>
          <VideoEmbed url={lesson.videoUrl} />
        </div>
      )}

      {/* Lesson Content - Enhanced */}
      <div className="bg-white rounded-3xl shadow-xl p-8 border-4 border-blue-200">
        <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
          <span className="text-4xl mr-3">📖</span>
          Lesson Content
        </h2>
        <div className="prose prose-lg max-w-none">
          <div className="whitespace-pre-wrap text-gray-800 leading-relaxed text-lg bg-gradient-to-br from-blue-50 to-purple-50 p-6 rounded-2xl">
            {lesson.content}
          </div>
        </div>
      </div>

      {/* Practice Questions - Enhanced */}
      {hasQuestions && (
        <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-3xl shadow-xl p-8 border-4 border-yellow-200">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900 flex items-center">
              <span className="text-4xl mr-3 animate-bounce">🧠</span>
              Practice Questions ({questions.length})
            </h2>
            
            {progress && progress.totalQuestions > 0 && (
              <div className="text-lg font-bold text-orange-700 bg-white px-4 py-2 rounded-full shadow-md">
                Score: {progress.correctAnswers}/{progress.totalQuestions} 
                ({Math.round((progress.correctAnswers / progress.totalQuestions) * 100)}%)
              </div>
            )}
          </div>

          <div className="text-center bg-white rounded-2xl p-8 shadow-lg">
            <div className="text-6xl mb-6 animate-bounce">🎯</div>
            <h3 className="text-2xl font-bold text-gray-900 mb-3">
              Ready to test your knowledge?
            </h3>
            <p className="text-gray-600 mb-8 text-lg">
              Answer {questions.length} questions to complete this lesson!
            </p>
            
            <Link
              to={`/lessons/${id}/practice`}
              className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-purple-500 via-pink-500 to-red-500 text-white text-xl font-bold rounded-full hover:from-purple-600 hover:via-pink-600 hover:to-red-600 transition-all transform hover:scale-110 shadow-2xl"
            >
              {progress?.answers?.length > 0 ? 'Continue Practice' : 'Start Practice'} 🚀
            </Link>
          </div>
        </div>
      )}

      {/* Completion Message - Enhanced */}
      {!hasQuestions && (
        <div className="bg-gradient-to-r from-green-100 via-emerald-100 to-teal-100 rounded-3xl shadow-xl p-8 text-center border-4 border-green-200">
          <div className="text-7xl mb-6 animate-bounce">🎉</div>
          <h3 className="text-3xl font-bold text-gray-900 mb-4">
            Great job reading the lesson!
          </h3>
          <p className="text-gray-700 mb-8 text-xl">
            You've completed this lesson. Keep up the amazing work!
          </p>
          
          <button
            onClick={() => {
              updateProgressMutation.mutate({ status: 'completed' });
              toast.success('Lesson completed! 🎉');
            }}
            disabled={isCompleted || updateProgressMutation.isLoading}
            className={`inline-flex items-center px-8 py-4 bg-gradient-to-r from-green-500 to-emerald-500 text-white text-xl font-bold rounded-full hover:from-green-600 hover:to-emerald-600 transition-all transform hover:scale-110 shadow-2xl ${isCompleted ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {isCompleted ? 'Completed! ✅' : 'Mark as Complete 🌟'}
          </button>
        </div>
      )}

      {/* Encouragement - Enhanced */}
      <div className="bg-gradient-to-r from-purple-100 via-pink-100 to-red-100 rounded-3xl shadow-xl p-8 text-center border-4 border-purple-200">
        <div className="text-6xl mb-4 animate-pulse">⭐</div>
        <h3 className="text-2xl font-bold text-purple-800 mb-3">
          You're doing amazing!
        </h3>
        <p className="text-purple-700 text-lg">
          Every question you answer makes you smarter. Keep learning and growing! 🌱
        </p>
      </div>
    </div>
  );
};

export default LessonView;