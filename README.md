# MSK Productivity Hub

A professional productivity application with task management, habit tracking, event scheduling, and an enterprise-grade streak system.

## Features

### 📋 Task Management
- Create, edit, and delete tasks
- Set due dates and times
- Priority levels (HIGH, MEDIUM, LOW)
- Task descriptions
- Recurring tasks (DAILY, WEEKLY, MONTHLY, YEARLY)
- Smart task completion tracking for recurring tasks

### 🎯 Habit Tracking
- Create and manage daily habits
- Track habit completion
- Visual progress indicators

### 📅 Calendar Integration
- Monthly calendar view
- Event scheduling with categories
- Color-coded event categories
- Event duplication
- Task display on calendar dates
- Day details sidebar with task/event overview

### 🔥 Professional Streak System
- **Live Streak Preview**: Real-time streak status updates throughout the day
- **75% Completion Threshold**: Successful days require >= 75% task completion
- **End-of-Day Finalization**: Streak values are permanently updated only at midnight
- **Undo Logic**: Live streak fluctuates during the day without permanent reset
- **Empty Day Handling**: Days with no tasks don't break or increase streak
- **Historical Tracking**: Complete streak history with daily statistics
- **Multi-Device Consistency**: Deterministic calculations across devices
- **Weekly Productivity Graph**: Visual chart showing completion rates for the week

### 📊 Analytics
- Weekly productivity charts
- Task completion statistics
- Streak history visualization
- Daily performance tracking

## Tech Stack

### Frontend
- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool
- **TailwindCSS** - Styling
- **Framer Motion** - Animations
- **Recharts** - Data visualization
- **React Hot Toast** - Notifications
- **Axios** - HTTP client

### Backend
- **Node.js** - Runtime
- **Express** - Web framework
- **TypeScript** - Type safety
- **Prisma** - ORM
- **PostgreSQL** - Database
- **JWT** - Authentication
- **bcrypt** - Password hashing

## Project Structure

```
MSK-Productivity-Hub/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma          # Database schema
│   ├── src/
│   │   ├── controllers/           # Request handlers
│   │   ├── services/              # Business logic
│   │   ├── routes/                # API routes
│   │   ├── middlewares/           # Express middlewares
│   │   └── index.ts               # Server entry point
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/            # React components
│   │   ├── pages/                 # Page components
│   │   ├── services/              # API services
│   │   ├── utils/                 # Utility functions
│   │   └── main.tsx               # React entry point
│   └── package.json
└── README.md
```

## Getting Started

### Prerequisites
- Node.js (v18 or higher)
- PostgreSQL database
- npm or yarn

### Installation

1. **Clone the repository**
```bash
git clone <your-repo-url>
cd MSK-Productivity-Hub
```

2. **Backend Setup**
```bash
cd backend
npm install
```

3. **Configure Environment Variables**
Create a `.env` file in the backend directory:
```env
DATABASE_URL="postgresql://username:password@localhost:5432/msk_productivity_hub"
JWT_SECRET="your-secret-key"
PORT=8000
```

4. **Run Database Migrations**
```bash
npx prisma generate
npx prisma db push
```

5. **Start Backend Server**
```bash
npm run dev
```
Backend will run on http://localhost:8000

6. **Frontend Setup**
```bash
cd frontend
npm install
```

7. **Start Frontend Development Server**
```bash
npm run dev
```
Frontend will run on http://localhost:5173

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Tasks
- `GET /api/tasks` - Get all tasks
- `POST /api/tasks` - Create new task
- `PUT /api/tasks/:id` - Update task
- `DELETE /api/tasks/:id` - Delete task
- `POST /api/tasks/:id/complete` - Complete task for today
- `POST /api/tasks/:id/uncomplete` - Uncomplete task for today
- `GET /api/tasks/today` - Get today's tasks
- `GET /api/tasks/range` - Get tasks for date range

### Habits
- `GET /api/habits` - Get all habits
- `POST /api/habits` - Create habit
- `PUT /api/habits/:id` - Update habit
- `DELETE /api/habits/:id` - Delete habit

### Events
- `GET /api/events` - Get all events
- `POST /api/events` - Create event
- `PUT /api/events/:id` - Update event
- `DELETE /api/events/:id` - Delete event

### User & Streak
- `GET /api/user/profile` - Get user profile
- `PUT /api/user/profile` - Update user profile
- `GET /api/user/streak` - Get current streak
- `GET /api/user/streak/live` - Get live streak preview
- `GET /api/user/streak/history` - Get streak history

## Database Schema

### Key Models
- **User** - User accounts and authentication
- **Task** - Tasks with recurrence support
- **TaskCompletionLog** - Task completion history for recurring tasks
- **Habit** - Daily habits
- **CalendarEvent** - Scheduled events
- **DailyStats** - Daily task completion statistics
- **StreakHistory** - Permanent streak records

## Streak System Details

### How It Works
1. **Live Preview**: The `/api/user/streak/live` endpoint provides real-time completion percentage and streak status
2. **Daily Finalization**: At midnight, the system evaluates the previous day's performance and permanently updates the streak
3. **Success Criteria**: A day is successful if >= 75% of visible tasks are completed
4. **Empty Days**: Days with zero tasks don't affect the streak
5. **History Tracking**: All daily statistics are stored in StreakHistory for analytics

### Streak States
- **Maintaining**: Current completion >= 75% (green indicator)
- **At Risk**: Current completion < 75% (orange indicator)
- **No Tasks**: No tasks for the day (gray indicator)

## Development

### Running Tests
```bash
# Backend
cd backend
npm test

# Frontend
cd frontend
npm test
```

### Building for Production
```bash
# Backend
cd backend
npm run build

# Frontend
cd frontend
npm run build
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License.

## Author

MSK Productivity Hub - A professional productivity application

## Acknowledgments

- Built with modern web technologies
- Inspired by productivity best practices
- Designed for enterprise-grade reliability
