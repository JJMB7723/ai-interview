import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import AuthContext from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './layouts/DashboardLayout';

import Login from './pages/Login';
import Register from './pages/Register';
import CandidateDashboard from './pages/CandidateDashboard';
import CandidateProfile from './pages/CandidateProfile';
import CandidateInterviews from './pages/CandidateInterviews';
import MockInterviewPortal from './pages/MockInterviewPortal';
import CandidateAssessments from './pages/CandidateAssessments';
import CodingAssessmentPortal from './pages/CodingAssessmentPortal';
import HRDashboard from './pages/HRDashboard';
import HRCandidates from './pages/HRCandidates';
import HRInterviews from './pages/HRInterviews';
import HRAssessments from './pages/HRAssessments';

const RootRedirect = () => {
  const { user, isAuthenticated, loading } = useContext(AuthContext);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50 dark:bg-[#090a0f]">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-brand-primary border-t-transparent"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Navigate to={user?.role === 'HR' ? '/hr' : '/candidate'} replace />;
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Candidate Workspace */}
          <Route 
            path="/candidate" 
            element={
              <ProtectedRoute allowedRoles={['CANDIDATE']}>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<CandidateDashboard />} />
            <Route path="profile" element={<CandidateProfile />} />
            <Route path="interviews" element={<CandidateInterviews />} />
            <Route path="interviews/session/:id" element={<MockInterviewPortal />} />
            <Route path="assessments" element={<CandidateAssessments />} />
            <Route path="assessments/:id" element={<CodingAssessmentPortal />} />
          </Route>

          {/* HR Recruiter Workspace */}
          <Route 
            path="/hr" 
            element={
              <ProtectedRoute allowedRoles={['HR']}>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<HRDashboard />} />
            <Route path="candidates" element={<HRCandidates />} />
            <Route path="interviews" element={<HRInterviews />} />
            <Route path="assessments" element={<HRAssessments />} />
          </Route>

          {/* Fallback Redirection */}
          <Route path="/" element={<RootRedirect />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;
