import { Link, useLocation } from 'react-router-dom';
import { getCurrentUser } from '../../services/authService.js';
import './Sidebar.css';

const Sidebar = () => {
  const user = getCurrentUser();
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  const studentLinks = [
    { path: '/dashboard', label: 'Dashboard' },
    { path: '/attendance', label: 'Attendance' },
    { path: '/engagement', label: 'Engagement' },
    { path: '/assignments', label: 'Assignments' },
    { path: '/quizzes', label: 'Quizzes' },
    { path: '/alerts', label: 'Alerts' },
    { path: '/progress', label: 'Progress' }
  ];

  const teacherLinks = [
    { path: '/dashboard', label: 'Dashboard' },
    { path: '/students', label: 'Students' },
    { path: '/attendance', label: 'Attendance' },
    { path: '/assignments', label: 'Assignments' },
    { path: '/quizzes', label: 'Quizzes' },
    { path: '/submissions', label: 'Submissions' },
    { path: '/risk-prediction', label: 'Risk Prediction' }
  ];

  const adminLinks = [
    { path: '/dashboard', label: 'Dashboard' },
    { path: '/users', label: 'User Management' }
  ];

  const links = user?.role === 'student' ? studentLinks : 
                user?.role === 'teacher' ? teacherLinks : 
                adminLinks;

  return (
    <aside className="sidebar">
      <nav className="sidebar-nav">
        {links.map(link => (
          <Link
            key={link.path}
            to={link.path}
            className={`nav-link ${isActive(link.path) ? 'active' : ''}`}
          >
            {link.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;
