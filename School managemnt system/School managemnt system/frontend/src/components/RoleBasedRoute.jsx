import StudentAttendance from '../pages/student/Attendance.jsx';
import TeacherAttendance from '../pages/teacher/Attendance.jsx';
import StudentAssignments from '../pages/student/Assignments.jsx';
import TeacherAssignments from '../pages/teacher/Assignments.jsx';
import StudentQuizzes from '../pages/student/Quizzes.jsx';
import TeacherQuizzes from '../pages/teacher/Quizzes.jsx';
import { getCurrentUser } from '../services/authService.js';

const RoleBasedRoute = ({ type }) => {
  const user = getCurrentUser();

  if (type === 'attendance') {
    return user?.role === 'student' ? <StudentAttendance /> : <TeacherAttendance />;
  }

  if (type === 'assignments') {
    return user?.role === 'student' ? <StudentAssignments /> : <TeacherAssignments />;
  }

  if (type === 'quizzes') {
    return user?.role === 'student' ? <StudentQuizzes /> : <TeacherQuizzes />;
  }

  return null;
};

export default RoleBasedRoute;
