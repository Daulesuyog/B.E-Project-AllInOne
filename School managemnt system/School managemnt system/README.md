# School Management System

A fullstack school management system built with React (Vite) frontend and Express/Node.js/MongoDB backend.

## Features

### Roles
- **Admin**: User management (create/manage teachers and students)
- **Teacher**: Create students, mark attendance, create assignments/quizzes, grade submissions, view risk predictions
- **Student**: View attendance, engagement, submit assignments/quizzes, view alerts and progress

### Student Features
- Attendance and engagement tracking
- Assignment & quiz submission
- Performance alerts (low marks/low engagement)
- Progress visualization with graphs

### Teacher Features
- Attendance monitoring for each student
- Assignment & quiz creation
- Student performance evaluation
- Risk prediction (integrates with external Flask API)

### Admin Features
- User management (students/teachers)

## Tech Stack

### Frontend
- React 19
- Vite
- React Router DOM
- Axios
- Recharts

### Backend
- Node.js
- Express
- MongoDB
- Mongoose
- JWT Authentication
- Bcrypt

## Setup Instructions

### Prerequisites
- Node.js (v18+)
- MongoDB (running locally or connection string)

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file (or update existing one):
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/school_db
JWT_SECRET=your-secret-key-change-in-production
ADMIN_USERID=admin
ADMIN_PASSWORD=admin123
FLASK_API_URL=http://localhost:5001/api/risk
```

4. Seed admin user:
```bash
npm run seed
```

5. Start the server:
```bash
npm start
# or for development with auto-reload
npm run dev
```

The backend will run on http://localhost:5000

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file:
```env
VITE_API_URL=http://localhost:5000/api
```

4. Start the development server:
```bash
npm run dev
```

The frontend will run on http://localhost:5173 (or another port if 5173 is taken)

## Default Login Credentials

After running the seed script:
- **User ID**: admin
- **Password**: admin123

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login

### Users
- `GET /api/users` - Get users (role-based filtering)
- `POST /api/users` - Create user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

### Attendance
- `GET /api/attendance` - Get attendance records
- `POST /api/attendance` - Mark attendance

### Engagement
- `GET /api/engagement` - Get engagement records
- `POST /api/engagement` - Mark engagement

### Assignments
- `GET /api/assignments` - Get assignments
- `POST /api/assignments` - Create assignment
- `PUT /api/assignments/:id` - Update assignment
- `DELETE /api/assignments/:id` - Delete assignment

### Quizzes
- `GET /api/quizzes` - Get quizzes
- `POST /api/quizzes` - Create quiz
- `PUT /api/quizzes/:id` - Update quiz
- `DELETE /api/quizzes/:id` - Delete quiz

### Submissions
- `GET /api/submissions` - Get submissions
- `POST /api/submissions/assignment` - Submit assignment
- `POST /api/submissions/quiz` - Submit quiz
- `PUT /api/submissions/:id/grade` - Grade submission

### Risk Prediction
- `GET /api/risk/:studentId` - Get risk prediction for student

## Notes

- This is not a production-grade application
- Keep things functional and simple
- The risk prediction feature requires an external Flask API (placeholder URL in .env)
- All authentication is done via JWT tokens
- Password hashing is done using bcrypt
