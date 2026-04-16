import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { isAuthenticated } from './services/authService.js';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import RoleBasedRoute from './components/RoleBasedRoute.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';

// Student pages
import StudentAttendance from './pages/student/Attendance.jsx';
import StudentEngagement from './pages/student/Engagement.jsx';
import StudentAssignments from './pages/student/Assignments.jsx';
import StudentQuizzes from './pages/student/Quizzes.jsx';
import StudentAlerts from './pages/student/Alerts.jsx';
import StudentProgress from './pages/student/Progress.jsx';

// Teacher pages
import TeacherStudents from './pages/teacher/Students.jsx';
import TeacherAttendance from './pages/teacher/Attendance.jsx';
import TeacherAssignments from './pages/teacher/Assignments.jsx';
import TeacherQuizzes from './pages/teacher/Quizzes.jsx';
import TeacherSubmissions from './pages/teacher/Submissions.jsx';
import RiskPrediction from './pages/teacher/RiskPrediction.jsx';

// Admin pages
import AdminUsers from './pages/admin/Users.jsx';

import './App.css';

function App() {
  return (
    <Router>
      <Routes>
        <Route
          path="/login"
          element={isAuthenticated() ? <Navigate to="/dashboard" replace /> : <Login />}
        />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        
        {/* Student-only Routes */}
        <Route
          path="/engagement"
          element={
            <ProtectedRoute allowedRoles={['student']}>
              <StudentEngagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="/alerts"
          element={
            <ProtectedRoute allowedRoles={['student']}>
              <StudentAlerts />
            </ProtectedRoute>
          }
        />
        <Route
          path="/progress"
          element={
            <ProtectedRoute allowedRoles={['student']}>
              <StudentProgress />
            </ProtectedRoute>
          }
        />

        {/* Role-based Routes (shared paths) */}
        <Route
          path="/attendance"
          element={
            <ProtectedRoute allowedRoles={['student', 'teacher']}>
              <RoleBasedRoute type="attendance" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/assignments"
          element={
            <ProtectedRoute allowedRoles={['student', 'teacher']}>
              <RoleBasedRoute type="assignments" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/quizzes"
          element={
            <ProtectedRoute allowedRoles={['student', 'teacher']}>
              <RoleBasedRoute type="quizzes" />
            </ProtectedRoute>
          }
        />

        {/* Teacher-only Routes */}
        <Route
          path="/students"
          element={
            <ProtectedRoute allowedRoles={['teacher']}>
              <TeacherStudents />
            </ProtectedRoute>
          }
        />
        <Route
          path="/submissions"
          element={
            <ProtectedRoute allowedRoles={['teacher']}>
              <TeacherSubmissions />
            </ProtectedRoute>
          }
        />
        <Route
          path="/risk-prediction"
          element={
            <ProtectedRoute allowedRoles={['teacher']}>
              <RiskPrediction />
            </ProtectedRoute>
          }
        />

        {/* Admin Routes */}
        <Route
          path="/users"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminUsers />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
