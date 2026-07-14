import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQuery } from 'react-query';
import { lessonService, userService, questionService } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import toast from 'react-hot-toast';
import { PlusIcon, TrashIcon } from '@heroicons/react/24/outline';

const CreateLesson = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [lessonData, setLessonData] = useState({
    title: '',
    description: '',
    content: '',
    subject: '',
    difficulty: 'beginner',
    estimatedDuration: 15,
    contentType: 'text',
    videoUrl: '',
    tags: []
  });
  const [questions, setQuestions] = useState([]);
  const [assignedChildren, setAssignedChildren] = useState([]);

  const { data: children } = useQuery('children', userService.getChildren);

  const createLessonMutation = useMutation(lessonService.create, {
    onSuccess: async (response) => {
      const lessonId = response.data.lesson._id;
      
      // Create questions
      if (questions.length > 0) {
        for (const question of questions) {
          await questionService.create({ ...question, lessonId });
        }
      }
      
      // Assign to children
      if (assignedChildren.length > 0) {
        await lessonService.assign(lessonId, assignedChildren);
      }
      
      toast.success('Lesson created successfully!');
      navigate('/lessons');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to create lesson');
    }
  });

  const handleLessonChange = (e) => {
    const { name, value } = e.target;
    setLessonData({ ...lessonData, [name]: value });
  };

  const addQuestion = () => {
    setQuestions([...questions, {
      question: '',
      type: 'multiple-choice',
      options: [
        { text: '', isCorrect: false },
        { text: '', isCorrect: false },
        { text: '', isCorrect: false },
        { text: '', isCorrect: false }
      ],
      correctAnswer: '',
      explanation: '',
      points: 1,
      difficulty: 'easy'
    }]);
  };

  const updateQuestion = (index, field, value) => {
    const updatedQuestions = [...questions];
    updatedQuestions[index][field] = value;
    setQuestions(updatedQuestions);
  };

  const updateQuestionOption = (questionIndex, optionIndex, field, value) => {
    const updatedQuestions = [...questions];
    updatedQuestions[questionIndex].options[optionIndex][field] = value;
    
    // If marking as correct, unmark others
    if (field === 'isCorrect' && value) {
      updatedQuestions[questionIndex].options.forEach((opt, idx) => {
        if (idx !== optionIndex) opt.isCorrect = false;
      });
    }
    
    setQuestions(updatedQuestions);
  };

  const removeQuestion = (index) => {
    setQuestions(questions.filter((_, i) => i !== index));
  };

  const handleSubmit = () => {
    if (!lessonData.title || !lessonData.description || !lessonData.content) {
      toast.error('Please fill in all required fields');
      return;
    }

    createLessonMutation.mutate(lessonData);
  };

  const childrenList = children?.data?.children || [];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Create New Lesson</h1>
        <div className="flex items-center space-x-2">
          <span className="text-sm text-gray-600">Step {step} of 3</span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="progress-bar">
        <div 
          className="progress-fill" 
          style={{ width: `${(step / 3) * 100}%` }}
        ></div>
      </div>

      {/* Step 1: Lesson Details */}
      {step === 1 && (
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Lesson Details</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Lesson Title *
              </label>
              <input
                type="text"
                name="title"
                className="input"
                placeholder="Enter lesson title"
                value={lessonData.title}
                onChange={handleLessonChange}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description *
              </label>
              <textarea
                name="description"
                className="textarea"
                rows={3}
                placeholder="Brief description of what children will learn"
                value={lessonData.description}
                onChange={handleLessonChange}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Subject *
                </label>
                <select
                  name="subject"
                  className="input"
                  value={lessonData.subject}
                  onChange={handleLessonChange}
                >
                  <option value="">Select Subject</option>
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
                  name="difficulty"
                  className="input"
                  value={lessonData.difficulty}
                  onChange={handleLessonChange}
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Duration (minutes)
                </label>
                <input
                  type="number"
                  name="estimatedDuration"
                  className="input"
                  min="5"
                  max="120"
                  value={lessonData.estimatedDuration}
                  onChange={handleLessonChange}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Content Type
              </label>
              <select
                name="contentType"
                className="input"
                value={lessonData.contentType}
                onChange={handleLessonChange}
              >
                <option value="text">Text Only</option>
                <option value="video">Video</option>
                <option value="mixed">Text + Video</option>
              </select>
            </div>

            {(lessonData.contentType === 'video' || lessonData.contentType === 'mixed') && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Video URL
                </label>
                <input
                  type="url"
                  name="videoUrl"
                  className="input"
                  placeholder="https://youtube.com/watch?v=..."
                  value={lessonData.videoUrl}
                  onChange={handleLessonChange}
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Lesson Content *
              </label>
              <textarea
                name="content"
                className="textarea"
                rows={8}
                placeholder="Write the main lesson content here..."
                value={lessonData.content}
                onChange={handleLessonChange}
              />
            </div>
          </div>

          <div className="flex justify-end mt-6">
            <button
              onClick={() => setStep(2)}
              className="btn-primary"
              disabled={!lessonData.title || !lessonData.description || !lessonData.content}
            >
              Next: Add Questions
            </button>
          </div>
        </div>
      )}

      {/* Step 2: Questions */}
      {step === 2 && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Practice Questions</h2>
            <button onClick={addQuestion} className="btn-secondary flex items-center">
              <PlusIcon className="w-4 h-4 mr-2" />
              Add Question
            </button>
          </div>

          {questions.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-600 mb-4">No questions added yet.</p>
              <button onClick={addQuestion} className="btn-primary">
                Add Your First Question
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {questions.map((question, index) => (
                <QuestionForm
                  key={index}
                  question={question}
                  index={index}
                  onUpdate={updateQuestion}
                  onUpdateOption={updateQuestionOption}
                  onRemove={removeQuestion}
                />
              ))}
            </div>
          )}

          <div className="flex justify-between mt-6">
            <button onClick={() => setStep(1)} className="btn-secondary">
              Back
            </button>
            <button onClick={() => setStep(3)} className="btn-primary">
              Next: Assign Children
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Assignment */}
      {step === 3 && (
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Assign to Children</h2>
          
          {childrenList.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-600 mb-4">No children accounts found.</p>
              <p className="text-sm text-gray-500">
                You can assign this lesson to children later from the lessons page.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {childrenList.map((child) => (
                <label key={child._id} className="flex items-center">
                  <input
                    type="checkbox"
                    className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                    checked={assignedChildren.includes(child._id)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setAssignedChildren([...assignedChildren, child._id]);
                      } else {
                        setAssignedChildren(assignedChildren.filter(id => id !== child._id));
                      }
                    }}
                  />
                  <span className="ml-3 text-sm text-gray-700">{child.name}</span>
                </label>
              ))}
            </div>
          )}

          <div className="flex justify-between mt-6">
            <button onClick={() => setStep(2)} className="btn-secondary">
              Back
            </button>
            <button
              onClick={handleSubmit}
              disabled={createLessonMutation.isLoading}
              className="btn-primary flex items-center"
            >
              {createLessonMutation.isLoading ? (
                <LoadingSpinner size="sm" />
              ) : (
                'Create Lesson'
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

const QuestionForm = ({ question, index, onUpdate, onUpdateOption, onRemove }) => {
  return (
    <div className="border border-gray-200 rounded-lg p-4">
      <div className="flex items-start justify-between mb-4">
        <h3 className="font-medium text-gray-900">Question {index + 1}</h3>
        <button
          onClick={() => onRemove(index)}
          className="text-red-600 hover:text-red-700"
        >
          <TrashIcon className="w-4 h-4" />
        </button>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Question Text
          </label>
          <textarea
            className="textarea"
            rows={2}
            placeholder="Enter your question..."
            value={question.question}
            onChange={(e) => onUpdate(index, 'question', e.target.value)}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Type
            </label>
            <select
              className="input"
              value={question.type}
              onChange={(e) => onUpdate(index, 'type', e.target.value)}
            >
              <option value="multiple-choice">Multiple Choice</option>
              <option value="true-false">True/False</option>
              <option value="short-answer">Short Answer</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Difficulty
            </label>
            <select
              className="input"
              value={question.difficulty}
              onChange={(e) => onUpdate(index, 'difficulty', e.target.value)}
            >
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>
        </div>

        {question.type === 'multiple-choice' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Answer Options (Click radio button to mark correct answer)
            </label>
            <div className="space-y-2">
              {question.options.map((option, optionIndex) => (
                <div 
                  key={optionIndex} 
                  className={`flex items-center space-x-2 p-2 rounded-lg transition-colors ${
                    option.isCorrect ? 'bg-green-50 border-2 border-green-300' : 'bg-white border-2 border-gray-200'
                  }`}
                >
                  <div className="flex items-center min-w-[120px]">
                    <input
                      type="radio"
                      name={`correct-${index}`}
                      checked={option.isCorrect}
                      onChange={(e) => onUpdateOption(index, optionIndex, 'isCorrect', e.target.checked)}
                      className="w-4 h-4 text-green-600 focus:ring-green-500 cursor-pointer"
                      title="Mark as correct answer"
                    />
                    <span className={`ml-2 text-xs font-medium ${option.isCorrect ? 'text-green-700' : 'text-gray-500'}`}>
                      {option.isCorrect ? '✓ Correct Answer' : 'Mark as correct'}
                    </span>
                  </div>
                  <input
                    type="text"
                    className="input flex-1"
                    placeholder={`Option ${optionIndex + 1}`}
                    value={option.text}
                    onChange={(e) => onUpdateOption(index, optionIndex, 'text', e.target.value)}
                  />
                </div>
              ))}
            </div>
            <p className="mt-2 text-xs text-blue-600 bg-blue-50 p-2 rounded">
              💡 Tip: Click the radio button next to the correct answer. Only one option can be marked as correct.
            </p>
          </div>
        )}

        {(question.type === 'true-false' || question.type === 'short-answer') && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Correct Answer
            </label>
            {question.type === 'true-false' ? (
              <select
                className="input"
                value={question.correctAnswer}
                onChange={(e) => onUpdate(index, 'correctAnswer', e.target.value)}
              >
                <option value="">Select...</option>
                <option value="true">True</option>
                <option value="false">False</option>
              </select>
            ) : (
              <input
                type="text"
                className="input"
                placeholder="Enter the correct answer"
                value={question.correctAnswer}
                onChange={(e) => onUpdate(index, 'correctAnswer', e.target.value)}
              />
            )}
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Explanation (Optional)
          </label>
          <textarea
            className="textarea"
            rows={2}
            placeholder="Explain why this is the correct answer..."
            value={question.explanation}
            onChange={(e) => onUpdate(index, 'explanation', e.target.value)}
          />
        </div>
      </div>
    </div>
  );
};

export default CreateLesson;