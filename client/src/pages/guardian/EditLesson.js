import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { lessonService, questionService, userService } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import toast from 'react-hot-toast';
import { PlusIcon, TrashIcon, ArrowLeftIcon } from '@heroicons/react/24/outline';

const EditLesson = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  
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

  const { data: lessonResponse, isLoading: lessonLoading } = useQuery(
    ['lesson', id],
    () => lessonService.getById(id)
  );

  const { data: children } = useQuery('children', userService.getChildren);

  const updateLessonMutation = useMutation(
    ({ id, data }) => lessonService.update(id, data),
    {
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to update lesson');
      }
    }
  );

  const createQuestionMutation = useMutation(questionService.create);
  const updateQuestionMutation = useMutation(
    ({ id, data }) => questionService.update(id, data)
  );
  const deleteQuestionMutation = useMutation(questionService.delete);

  useEffect(() => {
    if (lessonResponse) {
      const lesson = lessonResponse.data.lesson;
      const lessonQuestions = lessonResponse.data.questions || [];
      
      setLessonData({
        title: lesson.title,
        description: lesson.description,
        content: lesson.content,
        subject: lesson.subject,
        difficulty: lesson.difficulty,
        estimatedDuration: lesson.estimatedDuration,
        contentType: lesson.contentType,
        videoUrl: lesson.videoUrl || '',
        tags: lesson.tags || []
      });
      
      setQuestions(lessonQuestions.map(q => ({
        ...q,
        isNew: false
      })));
      
      setAssignedChildren(lesson.assignedTo?.map(child => child._id) || []);
    }
  }, [lessonResponse]);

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
      difficulty: 'easy',
      isNew: true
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
    
    if (field === 'isCorrect' && value) {
      updatedQuestions[questionIndex].options.forEach((opt, idx) => {
        if (idx !== optionIndex) opt.isCorrect = false;
      });
    }
    
    setQuestions(updatedQuestions);
  };

  const removeQuestion = async (index) => {
    const question = questions[index];
    
    if (!question.isNew && question._id) {
      try {
        await deleteQuestionMutation.mutateAsync(question._id);
        toast.success('Question deleted successfully');
      } catch (error) {
        toast.error('Failed to delete question');
        return;
      }
    }
    
    setQuestions(questions.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!lessonData.title || !lessonData.description || !lessonData.content) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      // 1. Update lesson details
      await updateLessonMutation.mutateAsync({ id, data: lessonData });

      // 2. Handle questions in parallel where possible
      const newQuestions = questions.filter(q => q.isNew);
      const existingQuestions = questions.filter(q => !q.isNew && q._id);

      await Promise.all([
        ...newQuestions.map(q => createQuestionMutation.mutateAsync({ ...q, lessonId: id })),
        ...existingQuestions.map(q => updateQuestionMutation.mutateAsync({ id: q._id, data: q }))
      ]);

      // 3. Update assignments
      await lessonService.assign(id, assignedChildren);

      // 4. Invalidate and navigate only after everything succeeds
      queryClient.invalidateQueries(['lesson', id]);
      queryClient.invalidateQueries('lessons');
      toast.success('Lesson updated successfully!');
      navigate('/lessons');
    } catch (error) {
      console.error('Error updating lesson:', error);
      toast.error('Something went wrong. Please try again.');
    }
  };

  if (lessonLoading) {
    return <LoadingSpinner className="py-8" />;
  }

  const childrenList = children?.data?.children || [];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <button
            onClick={() => navigate('/lessons')}
            className="flex items-center text-gray-600 hover:text-gray-900 mr-4"
          >
            <ArrowLeftIcon className="w-4 h-4 mr-2" />
            Back
          </button>
          <h1 className="text-2xl font-bold text-gray-900">Edit Lesson</h1>
        </div>
      </div>

      {/* Lesson Details */}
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
              value={lessonData.content}
              onChange={handleLessonChange}
            />
          </div>
        </div>
      </div>

      {/* Questions */}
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
                key={question._id || index}
                question={question}
                index={index}
                onUpdate={updateQuestion}
                onUpdateOption={updateQuestionOption}
                onRemove={removeQuestion}
              />
            ))}
          </div>
        )}
      </div>

      {/* Assignment */}
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Assign to Children</h2>
        
        {childrenList.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-600">No children accounts found.</p>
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
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <button
          onClick={handleSubmit}
          disabled={updateLessonMutation.isLoading}
          className="btn-primary flex items-center"
        >
          {updateLessonMutation.isLoading ? (
            <LoadingSpinner size="sm" />
          ) : (
            'Save Changes'
          )}
        </button>
      </div>
    </div>
  );
};

const QuestionForm = ({ question, index, onUpdate, onUpdateOption, onRemove }) => {
  return (
    <div className="border border-gray-200 rounded-lg p-4">
      <div className="flex items-start justify-between mb-4">
        <h3 className="font-medium text-gray-900">
          Question {index + 1} {question.isNew && <span className="text-xs text-blue-600">(New)</span>}
        </h3>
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
              {question.options?.map((option, optionIndex) => (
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
            value={question.explanation}
            onChange={(e) => onUpdate(index, 'explanation', e.target.value)}
          />
        </div>
      </div>
    </div>
  );
};

export default EditLesson;