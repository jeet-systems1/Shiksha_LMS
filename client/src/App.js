import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';

// Auth components
import Landing from './pages/auth/Landing';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';

// Guardian components
import GuardianDashboard from './pages/guardian/Dashboard';
import GuardianLessons from './pages/guardian/Lessons';
import CreateLesson from './pages/guardian/CreateLesson';
import EditLesson from './pages/guardian/EditLesson';
import GuardianProgress from './pages/guardian/Progress';

// Child components
import ChildDashboard from './pages/child/Dashboard';
import ChildLessons from './pages/child/Lessons';
import LessonView from './pages/child/LessonView';
import QuestionPractice from './pages/child/QuestionPractice';

// Shared components
import Layout from './components/Layout';
import LoadingSpinner from './components/LoadingSpinner';
import ErrorBoundary from './components/ErrorBoundary';

function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!user) {
    return (
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    );
  }

  return (
    <ErrorBoundary>
      <Layout>
        <Routes>
          {user.role === 'guardian' ? (
            <>
              <Route path="/" element={<GuardianDashboard />} />
              <Route path="/lessons" element={<GuardianLessons />} />
              <Route path="/lessons/create" element={<CreateLesson />} />
              <Route path="/lessons/:id/edit" element={<EditLesson />} />
              <Route path="/progress" element={<GuardianProgress />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </>
          ) : (
            <>
              <Route path="/" element={<ChildDashboard />} />
              <Route path="/lessons" element={<ChildLessons />} />
              <Route path="/lessons/:id" element={<LessonView />} />
              <Route path="/lessons/:id/practice" element={<QuestionPractice />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </>
          )}
        </Routes>
      </Layout>
    </ErrorBoundary>
  );
}

export default App;