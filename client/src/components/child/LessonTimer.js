import React, { useState, useEffect } from 'react';
import { ClockIcon } from '@heroicons/react/24/outline';

const LessonTimer = ({ estimatedDuration, onTimeUp }) => {
  const [timeLeft, setTimeLeft] = useState(estimatedDuration * 60); // Convert minutes to seconds
  const [isRunning, setIsRunning] = useState(true);

  useEffect(() => {
    if (!isRunning || timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          if (onTimeUp) onTimeUp();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isRunning, timeLeft, onTimeUp]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getProgressPercentage = () => {
    const totalSeconds = estimatedDuration * 60;
    return ((totalSeconds - timeLeft) / totalSeconds) * 100;
  };

  const getTimerColor = () => {
    const percentage = (timeLeft / (estimatedDuration * 60)) * 100;
    if (percentage > 50) return 'text-green-600 bg-green-50 border-green-300';
    if (percentage > 25) return 'text-yellow-600 bg-yellow-50 border-yellow-300';
    return 'text-red-600 bg-red-50 border-red-300';
  };

  const getProgressColor = () => {
    const percentage = (timeLeft / (estimatedDuration * 60)) * 100;
    if (percentage > 50) return 'bg-green-500';
    if (percentage > 25) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  return (
    <div className={`rounded-xl border-2 p-4 transition-all duration-300 ${getTimerColor()}`}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2">
          <ClockIcon className="w-5 h-5" />
          <span className="font-medium text-sm">Time Remaining</span>
        </div>
        <div className="text-2xl font-bold font-mono">
          {formatTime(timeLeft)}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div
          className={`h-2 rounded-full transition-all duration-1000 ${getProgressColor()}`}
          style={{ width: `${100 - getProgressPercentage()}%` }}
        ></div>
      </div>

      {/* Time Status */}
      <div className="mt-2 text-xs text-center">
        {timeLeft === 0 ? (
          <span className="font-medium">⏰ Time's up! Great effort!</span>
        ) : timeLeft < 60 ? (
          <span className="font-medium animate-pulse">⚡ Less than a minute left!</span>
        ) : timeLeft < 300 ? (
          <span className="font-medium">🏃 Almost there! Keep going!</span>
        ) : (
          <span>📚 Take your time and learn well!</span>
        )}
      </div>
    </div>
  );
};

export default LessonTimer;