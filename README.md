# Guardian Learning Platform

A stress-free learning platform for children with guardian control and progress tracking.

## Core Philosophy
- Learning should be enjoyable, not pressurized
- Focus on consistency, understanding, and growth instead of ranking
- Guardian controls content and monitors progress gently

## Features

### Guardian Panel
- Add and manage lessons (text, videos, notes)
- Create practice questions for each lesson
- Set daily learning goals
- View child's progress dashboard
- Track time spent on activities
- Monitor improvement and consistency

### Child Panel
- Simple, friendly interface
- View assigned lessons
- Read content in small sections
- Solve practice questions
- Receive positive feedback
- Progress tracking with encouragement

## Tech Stack
- **Frontend**: React with responsive design
- **Backend**: Node.js + Express REST API
- **Database**: MongoDB
- **Authentication**: JWT with role-based access

## Quick Start

1. **Install dependencies**:
   ```bash
   npm run install-all
   ```

2. **Set up environment variables**:
   - Copy `.env.example` to `.env` in the server folder
   - Add your MongoDB connection string and JWT secret

3. **Start development servers**:
   ```bash
   npm run dev
   ```

4. **Access the application**:
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

## Project Structure

```
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── pages/         # Page components
│   │   ├── services/      # API services
│   │   ├── utils/         # Utility functions
│   │   └── styles/        # CSS styles
├── server/                # Node.js backend
│   ├── controllers/       # Route controllers
│   ├── middleware/        # Custom middleware
│   ├── models/           # Database models
│   ├── routes/           # API routes
│   └── utils/            # Server utilities
└── docs/                 # Documentation
```

## MVP Features
- [x] User authentication (Guardian/Child roles)
- [x] Lesson creation and management
- [x] Question practice system
- [x] Time tracking
- [x] Progress dashboard
- [x] Activity logging

## Future Enhancements
- AI explanations for wrong answers
- Smart practice suggestions
- Auto content generation
- Advanced analytics