---
name: Fullstack School Management System
overview: Build a minimal fullstack school management system with React/Vite frontend and Express/Node.js/MongoDB backend, featuring role-based access (Admin/Teacher/Student), attendance tracking, assignments/quizzes, performance monitoring, and risk prediction API integration.
todos: []
---

# Fullstack School Management System

## Architecture Overview

```
Frontend (React + Vite)
    ↓
Backend API (Express + Node.js)
    ↓
MongoDB (Mongoose)
    ↓
External Flask API (Risk Prediction)
```

## Project Structure

```
School/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── utils/
│   │   └── App.jsx
│   ├── package.json
│   └── vite.config.js
├── backend/
│   ├── src/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── middleware/
│   │   ├── controllers/
│   │   ├── config/
│   │   └── server.js
│   ├── package.json
│   └── .env
└── README.md
```

## Database Schema

### User Model

- `_id`, `userId` (unique ID for login), `password` (hashed), `role` (admin/teacher/student), `name`, `email`, `createdBy` (user ID who created this user), `createdAt`, `updatedAt`
- Admin: 1 default admin (seeded)
- Teachers: created by admin
- Students: created by teachers

### Attendance Model

- `studentId`, `date`, `status` (present/absent), `markedBy` (teacher ID), `createdAt`

### Engagement Model

- `studentId`, `date`, `score` (0-100), `notes`, `markedBy` (teacher ID), `createdAt`

### Assignment Model

- `title`, `description`, `dueDate`, `createdBy` (teacher ID), `class/grade`, `maxMarks`, `createdAt`

### Quiz Model

- `title`, `description`, `questions` (array of {question, options, correctAnswer}), `dueDate`, `createdBy` (teacher ID), `class/grade`, `maxMarks`, `createdAt`

### Submission Model

- `assignmentId` or `quizId`, `studentId`, `type` (assignment/quiz), `answers`/`submissionFile`, `marks` (null initially, set by teacher), `submittedAt`, `gradedAt`

## Backend Implementation

### Core Files

**`backend/src/server.js`**

- Express server setup
- MongoDB connection
- Middleware (cors, body-parser, auth)
- Route mounting
- Server startup

**`backend/src/config/database.js`**

- MongoDB connection using Mongoose
- Connection error handling

**`backend/src/models/User.js`**

- User schema with role validation
- Password hashing middleware (bcrypt)
- Methods: comparePassword

**`backend/src/models/Attendance.js`**, **`backend/src/models/Engagement.js`**, **`backend/src/models/Assignment.js`**, **`backend/src/models/Quiz.js`**, **`backend/src/models/Submission.js`**

- Mongoose schemas for each entity

**`backend/src/middleware/auth.js`**

- JWT token verification
- Role-based authorization middleware (requireRole)

**`backend/src/controllers/authController.js`**

- `login`: Verify credentials, return JWT token

**`backend/src/controllers/userController.js`**

- `getUsers`: Get users based on role (admin: all, teacher: students only)
- `createUser`: Create teacher (admin) or student (teacher)
- `updateUser`, `deleteUser`

**`backend/src/controllers/attendanceController.js`**

- `markAttendance`: Teacher marks student attendance
- `getAttendance`: Get attendance records (student: own, teacher: all students)

**`backend/src/controllers/engagementController.js`**

- `markEngagement`: Teacher marks engagement score
- `getEngagement`: Get engagement records

**`backend/src/controllers/assignmentController.js`**

- `createAssignment`: Teacher creates assignment
- `getAssignments`: Get assignments (student: assigned to them, teacher: their assignments)
- `updateAssignment`, `deleteAssignment`

**`backend/src/controllers/quizController.js`**

- Similar to assignment controller

**`backend/src/controllers/submissionController.js`**

- `submitAssignment`/`submitQuiz`: Student submits
- `getSubmissions`: Get submissions (student: own, teacher: all for their assignments/quizzes)
- `gradeSubmission`: Teacher grades submission

**`backend/src/controllers/riskController.js`**

- `getRiskPrediction`: Hit external Flask API with student data (axios)
- Accept student ID, send relevant data (attendance, engagement, performance)
- Return risk prediction data

**`backend/src/routes/auth.js`**, **`backend/src/routes/users.js`**, etc.

- Route definitions with middleware and controller functions

**`backend/src/scripts/seedAdmin.js`**

- Script to create default admin user
- Default credentials: admin/admin123 (or from env)

### API Endpoints

```
POST   /api/auth/login
GET    /api/users (role-based filtering)
POST   /api/users (create teacher/student)
PUT    /api/users/:id
DELETE /api/users/:id
GET    /api/attendance
POST   /api/attendance
GET    /api/engagement
POST   /api/engagement
GET    /api/assignments
POST   /api/assignments
PUT    /api/assignments/:id
DELETE /api/assignments/:id
GET    /api/quizzes
POST   /api/quizzes
PUT    /api/quizzes/:id
DELETE /api/quizzes/:id
GET    /api/submissions
POST   /api/submissions
PUT    /api/submissions/:id (grade submission)
GET    /api/risk/:studentId
```

## Frontend Implementation

### Core Files

**`frontend/src/App.jsx`**

- Router setup (react-router-dom)
- Protected routes with role-based access
- Theme provider (consistent colors)
- Layout wrapper

**`frontend/src/utils/theme.js`**

- Color scheme definition (primary, secondary, background, text colors)
- Export theme object for consistent use

**`frontend/src/services/api.js`**

- Axios instance with base URL
- Request interceptor (add JWT token)
- Response interceptor (handle errors)

**`frontend/src/services/authService.js`**

- `login(userId, password)`: Call login API, store token
- `logout()`: Clear token
- `getCurrentUser()`: Decode token or fetch user data

**`frontend/src/components/Layout/Header.jsx`**

- Navigation bar with user info
- Logout button

**`frontend/src/components/Layout/Sidebar.jsx`**

- Role-based navigation menu

**`frontend/src/pages/Login.jsx`**

- Login form (userId, password)
- Redirect based on role after login

**`frontend/src/pages/Dashboard.jsx`**

- Role-specific dashboard content
- Student: Overview cards, recent alerts
- Teacher: Quick stats, recent activities
- Admin: User management overview

### Student Pages

**`frontend/src/pages/student/Attendance.jsx`**

- Display attendance calendar/table
- Show attendance history with dates

**`frontend/src/pages/student/Engagement.jsx`**

- Display engagement scores over time
- Chart visualization (recharts)

**`frontend/src/pages/student/Assignments.jsx`**

- List assignments with due dates
- Submit assignment (text/file upload)
- View graded submissions with marks

**`frontend/src/pages/student/Quizzes.jsx`**

- List quizzes with due dates
- Take quiz (display questions, select answers)
- View quiz results

**`frontend/src/pages/student/Alerts.jsx`**

- Display performance alerts
- Filter: Low marks (below 60%), Low engagement (below 70%)

**`frontend/src/pages/student/Progress.jsx`**

- Progress visualization with charts (recharts)
- Graphs: Attendance over time, Engagement trend, Marks distribution

### Teacher Pages

**`frontend/src/pages/teacher/Attendance.jsx`**

- Mark attendance for students (date picker, student list, present/absent)
- View attendance records for all students
- Attendance summary table

**`frontend/src/pages/teacher/Students.jsx`**

- List all students
- Create new student (form: userId, name, email, password)
- Edit/delete students

**`frontend/src/pages/teacher/Assignments.jsx`**

- List all assignments
- Create assignment form (title, description, due date, max marks)
- Edit/delete assignments
- View submissions for each assignment

**`frontend/src/pages/teacher/Quizzes.jsx`**

- List all quizzes
- Create quiz form (title, description, questions array, due date, max marks)
- Edit/delete quizzes
- View submissions for each quiz

**`frontend/src/pages/teacher/GradeSubmission.jsx`**

- View submission details
- Grade assignment/quiz (enter marks)
- Display student performance metrics

**`frontend/src/pages/teacher/RiskPrediction.jsx`**

- Select student
- Call risk prediction API
- Display risk prediction results

### Admin Pages

**`frontend/src/pages/admin/Users.jsx`**

- User management table
- Filter by role (teacher/student)
- Create user (role selection, form fields)
- Edit/delete users
- Search functionality

## Styling

- Use a simple CSS framework or inline styles with consistent theme
- Suggested: CSS Modules or styled-components with theme
- Color scheme: Choose primary color (e.g., blue #2563eb), secondary, success, warning, error
- Responsive design with mobile-friendly layouts

## Configuration

**`backend/.env`**

- `PORT=5000`
- `MONGODB_URI=mongodb://localhost:27017/school_db`
- `JWT_SECRET=your-secret-key`
- `ADMIN_USERID=admin`
- `ADMIN_PASSWORD=admin123`
- `FLASK_API_URL=http://localhost:5001/api/risk` (placeholder)

**`frontend/.env`**

- `VITE_API_URL=http://localhost:5000/api`

## Implementation Steps

1. **Backend Setup**: Initialize Express project, install dependencies (express, mongoose, bcrypt, jsonwebtoken, cors, dotenv, axios)
2. **Database Models**: Create all Mongoose models
3. **Auth System**: Implement login, JWT middleware
4. **Backend Routes**: Implement all API endpoints
5. **Seed Script**: Create admin user seed script
6. **Frontend Setup**: Initialize Vite React project, install dependencies (react-router-dom, axios, recharts)
7. **Frontend Services**: Create API service layer
8. **Authentication UI**: Login page, protected routes
9. **Student UI**: All student pages and components
10. **Teacher UI**: All teacher pages and components
11. **Admin UI**: User management page
12. **Styling**: Apply consistent theme across all pages
13. **Testing**: Test all flows (login, CRUD operations, role-based access)