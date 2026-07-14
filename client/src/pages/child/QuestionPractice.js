import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { questionService, progressService, activityService, lessonService } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import LessonTimer from '../../components/child/LessonTimer';
import toast from 'react-hot-toast';
import { 
  ArrowLeftIcon, 
  CheckCircleIcon, 
  XCircleIcon,
  StarIcon 
} from '@heroicons/react/24/outline';

const QuestionPractice = () => {
  const { id } = useParams();
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState('');
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [explanation, setExplanation] = useState('');
  const [score, setScore] = useState({ correct: 0, total: 0 });
  const [isComplete, setIsComplete] = useState(false);
  const queryClient = useQueryClient();

  const { data: questionsData, isLoading } = useQuery(
    ['questions', id],
    () => questionService.getByLesson(id)
  );

  const { data: lessonData } = useQuery(
    ['lesson', id],
    () => lessonService.getById(id)
  );

  const submitAnswerMutation = useMutation(questionService.submitAnswer, {
    onSuccess: (response) => {
      setIsCorrect(response.data.isCorrect);
      setExplanation(response.data.explanation || '');
      setShowResult(true);
      
      if (response.data.isCorrect) {
        setScore(prev => ({ ...prev, correct: prev.correct + 1 }));
        toast.success('Correct! Well done! 🎉');
      } else {
        toast.error('Not quite right, but keep trying! 💪');
      }
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to submit answer');
    }
  });

  const updateProgressMutation = useMutation(
    (data) => progressService.updateLesson(id, data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['lesson-progress', id]);
        queryClient.invalidateQueries('child-progress');
        queryClient.invalidateQueries('child-dashboard');
      }
    }
  );

  const logActivityMutation = useMutation(activityService.log);

  useEffect(() => {
    if (questionsData) {
      const questions = questionsData.data.questions;
      setScore(prev => ({ ...prev, total: questions.length }));
    }
  }, [questionsData]);

  if (isLoading) {
    return <LoadingSpinner className="py-8" />;
  }

  const questions = questionsData?.data?.questions || [];
  const lesson = lessonData?.data?.lesson;

  if (questions.length === 0) {
    return (
      <div className="max-w-2xl mx-auto text-center py-12">
        <div className="text-6xl mb-4">🤔</div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">No questions available</h2>
        <p className="text-gray-600 mb-4">This lesson doesn't have practice questions yet.</p>
        <Link to={`/lessons/${id}`} className="btn-child">
          Back to Lesson
        </Link>
      </div>
    );
  }

  const question = questions[currentQuestion];
  const isLastQuestion = currentQuestion === questions.length - 1;

  const handleTimeUp = () => {
    toast('Time is up! Submit your answers! ⏰', {
      duration: 5000,
      icon: '⚡',
    });
  };

  const handleAnswerSelect = (answer) => {
    setSelectedAnswer(answer);
  };

  const handleSubmitAnswer = () => {
    if (!selectedAnswer) {
      toast.error('Please select an answer first! 🤔');
      return;
    }

    submitAnswerMutation.mutate({
      questionId: question._id,
      answer: selectedAnswer
    });
  };

  const handleNextQuestion = () => {
    if (isLastQuestion) {
      setIsComplete(true);
      // Fix: pass id and data correctly
      updateProgressMutation.mutate({ status: 'completed' });
      logActivityMutation.mutate({
        lessonId: id,
        activityType: 'lesson-complete',
        startTime: new Date().toISOString(),
        endTime: new Date().toISOString()
      });
    } else {
      setCurrentQuestion(prev => prev + 1);
      setSelectedAnswer('');
      setShowResult(false);
      setIsCorrect(false);
      setExplanation('');
    }
  };

  const getScoreEmoji = (percentage) => {
    if (percentage >= 90) return '🌟';
    if (percentage >= 80) return '🎉';
    if (percentage >= 70) return '👏';
    if (percentage >= 60) return '👍';
    return '💪';
  };

  const getEncouragementMessage = (percentage) => {
    if (percentage >= 90) return "Outstanding work! You're a learning superstar!";
    if (percentage >= 80) return "Excellent job! You really understand this topic!";
    if (percentage >= 70) return "Great work! You're doing really well!";
    if (percentage >= 60) return "Good effort! Keep practicing and you'll get even better!";
    return "Nice try! Every mistake helps you learn something new!";
  };

  if (isComplete) {
    const percentage = Math.round((score.correct / score.total) * 100);
    
    return (
      <div className="max-w-2xl mx-auto">
        <div className="card-child text-center bg-gradient-to-r from-green-100 to-blue-100">
          <div className="text-6xl mb-4">{getScoreEmoji(percentage)}</div>
          
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Lesson Complete!
          </h1>
          
          <div className="text-4xl font-bold text-purple-600 mb-2">
            {score.correct}/{score.total}
          </div>
          
          <div className="text-lg text-gray-700 mb-4">
            You got {percentage}% correct!
          </div>
          
          <p className="text-gray-600 mb-6">
            {getEncouragementMessage(percentage)}
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/lessons" className="btn-child">
              More Lessons 📚
            </Link>
            <Link to="/" className="btn-secondary">
              Dashboard 🏠
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Link 
          to={`/lessons/${id}`} 
          className="flex items-center text-purple-600 hover:text-purple-700 font-medium"
        >
          <ArrowLeftIcon className="w-4 h-4 mr-2" />
          Back to Lesson
        </Link>
        
        <div className="text-sm text-gray-600">
          Question {currentQuestion + 1} of {questions.length}
        </div>
      </div>

      {/* Timer */}
      {lesson && (
        <LessonTimer 
          estimatedDuration={lesson.estimatedDuration} 
          onTimeUp={handleTimeUp}
        />
      )}

      {/* Progress Bar */}
      <div className="progress-bar">
        <div 
          className="progress-fill"
          style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
        ></div>
      </div>

      {/* Score */}
      <div className="text-center">
        <div className="inline-flex items-center px-4 py-2 bg-purple-100 text-purple-700 rounded-full">
          <StarIcon className="w-4 h-4 mr-2" />
          Score: {score.correct}/{currentQuestion + (showResult ? 1 : 0)}
        </div>
      </div>

      {/* Question Card */}
      <div className="card-child">
        <div className="mb-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">
            {question.question}
          </h2>
          
          {question.type === 'multiple-choice' && (
            <div className="space-y-3">
              {question.options.map((option, index) => (
                <button
                  key={index}
                  onClick={() => !showResult && handleAnswerSelect(option._id)}
                  disabled={showResult}
                  className={`w-full p-4 text-left rounded-lg border-2 transition-all ${
                    selectedAnswer === option._id
                      ? showResult
                        ? isCorrect
                          ? 'border-green-500 bg-green-50'
                          : 'border-red-500 bg-red-50'
                        : 'border-purple-500 bg-purple-50'
                      : 'border-gray-200 hover:border-gray-300 bg-white'
                  } ${showResult ? 'cursor-not-allowed' : 'cursor-pointer hover:shadow-md'}`}
                >
                  <div className="flex items-center">
                    <div className={`w-6 h-6 rounded-full border-2 mr-3 flex items-center justify-center ${
                      selectedAnswer === option._id
                        ? showResult
                          ? isCorrect
                            ? 'border-green-500 bg-green-500'
                            : 'border-red-500 bg-red-500'
                          : 'border-purple-500 bg-purple-500'
                        : 'border-gray-300'
                    }`}>
                      {selectedAnswer === option._id && (
                        showResult ? (
                          isCorrect ? (
                            <CheckCircleIcon className="w-4 h-4 text-white" />
                          ) : (
                            <XCircleIcon className="w-4 h-4 text-white" />
                          )
                        ) : (
                          <div className="w-2 h-2 bg-white rounded-full"></div>
                        )
                      )}
                    </div>
                    <span className="text-gray-900">{option.text}</span>
                  </div>
                </button>
              ))}
            </div>
          )}

          {question.type === 'true-false' && (
            <div className="space-y-3">
              {['true', 'false'].map((option) => (
                <button
                  key={option}
                  onClick={() => !showResult && handleAnswerSelect(option)}
                  disabled={showResult}
                  className={`w-full p-4 text-left rounded-lg border-2 transition-all ${
                    selectedAnswer === option
                      ? showResult
                        ? isCorrect
                          ? 'border-green-500 bg-green-50'
                          : 'border-red-500 bg-red-50'
                        : 'border-purple-500 bg-purple-50'
                      : 'border-gray-200 hover:border-gray-300 bg-white'
                  } ${showResult ? 'cursor-not-allowed' : 'cursor-pointer hover:shadow-md'}`}
                >
                  <div className="flex items-center">
                    <div className={`w-6 h-6 rounded-full border-2 mr-3 flex items-center justify-center ${
                      selectedAnswer === option
                        ? showResult
                          ? isCorrect
                            ? 'border-green-500 bg-green-500'
                            : 'border-red-500 bg-red-500'
                          : 'border-purple-500 bg-purple-500'
                        : 'border-gray-300'
                    }`}>
                      {selectedAnswer === option && (
                        showResult ? (
                          isCorrect ? (
                            <CheckCircleIcon className="w-4 h-4 text-white" />
                          ) : (
                            <XCircleIcon className="w-4 h-4 text-white" />
                          )
                        ) : (
                          <div className="w-2 h-2 bg-white rounded-full"></div>
                        )
                      )}
                    </div>
                    <span className="text-gray-900 capitalize">{option}</span>
                  </div>
                </button>
              ))}
            </div>
          )}

          {question.type === 'short-answer' && (
            <div>
              <input
                type="text"
                value={selectedAnswer}
                onChange={(e) => !showResult && setSelectedAnswer(e.target.value)}
                disabled={showResult}
                className="input w-full"
                placeholder="Type your answer here..."
              />
            </div>
          )}
        </div>

        {/* Result Feedback */}
        {showResult && (
          <div className={`p-4 rounded-lg mb-4 ${
            isCorrect ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
          }`}>
            <div className="flex items-center mb-2">
              {isCorrect ? (
                <CheckCircleIcon className="w-5 h-5 text-green-600 mr-2" />
              ) : (
                <XCircleIcon className="w-5 h-5 text-red-600 mr-2" />
              )}
              <span className={`font-medium ${isCorrect ? 'text-green-800' : 'text-red-800'}`}>
                {isCorrect ? 'Correct! 🎉' : 'Not quite right 💪'}
              </span>
            </div>
            {explanation && (
              <p className={`text-sm ${isCorrect ? 'text-green-700' : 'text-red-700'}`}>
                {explanation}
              </p>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex justify-center">
          {!showResult ? (
            <button
              onClick={handleSubmitAnswer}
              disabled={!selectedAnswer || submitAnswerMutation.isLoading}
              className="btn-child disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitAnswerMutation.isLoading ? (
                <LoadingSpinner size="sm" />
              ) : (
                'Submit Answer 🚀'
              )}
            </button>
          ) : (
            <button
              onClick={handleNextQuestion}
              className="btn-child"
            >
              {isLastQuestion ? 'Complete Lesson! 🌟' : 'Next Question →'}
            </button>
          )}
        </div>
      </div>

      {/* Encouragement */}
      <div className="card-child bg-gradient-to-r from-yellow-100 to-orange-100 text-center">
        <div className="text-2xl mb-2">🌟</div>
        <p className="text-orange-800 font-medium">
          You're doing great! Keep going! 💪
        </p>
      </div>
    </div>
  );
};

export default QuestionPractice;