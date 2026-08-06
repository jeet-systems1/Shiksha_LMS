# 🎓 Shiksha

### A stress-free learning platform for children, built around guardian control and personal growth.

![License](https://img.shields.io/badge/license-MIT-purple?style=flat-square)
![React](https://img.shields.io/badge/React-18-blue?style=flat-square&logo=react)
![Node](https://img.shields.io/badge/Node.js-Express-green?style=flat-square&logo=node.js)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-brightgreen?style=flat-square&logo=mongodb)

</div>

---

## Philosophy

Most learning platforms compete on rankings and scores. Shiksha competes on **consistency**.

Children learn better when they feel safe to make mistakes and try again — no leaderboards, no pressure, just growth tracked by the people who care about them most.

---

## Features

### Guardian Panel
- Create and manage lessons with rich text content
- Add multiple-choice, true/false, and short-answer practice questions
- Invite children using a unique guardian code — no complex setup
- Track time spent studying, accuracy trends, and learning streaks
- View detailed progress dashboards per child

### Child Panel
- Clean, friendly interface designed for young learners
- Read lessons in focused sections
- Practice questions with instant, encouraging feedback
- Personal progress tracking — no comparison to others

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, React Router v6, Tailwind CSS |
| State / Data | React Query, Axios |
| Charts | Recharts |
| Backend | Node.js, Express |
| Database | MongoDB, Mongoose |
| Auth | JWT, bcryptjs |
| Security | Helmet, express-rate-limit, express-validator |
| Email | Nodemailer |
| Dev tooling | Concurrently, Nodemon |

---

## Project Structure

```
shiksha/
├── client/                       # React frontend
│   └── src/
│       ├── components/           # Shared UI components
│       │   ├── guardian/         # Guardian-specific components
│       │   └── child/            # Child-specific components
│       ├── pages/
│       │   ├── auth/             # Landing, Login, Register, Reset
│       │   ├── guardian/         # Dashboard, Lessons, Progress
│       │   └── child/            # Dashboard, Lessons, Practice
│       ├── contexts/             # AuthContext
│       └── services/             # Axios API layer
│
└── server/                       # Node.js + Express backend
    ├── controllers/              # Business logic
    ├── middleware/               # Auth middleware
    ├── models/                   # Mongoose schemas
    ├── routes/                   # API route definitions
    └── utils/                    # Email helpers
```

---

## Getting Started

### Prerequisites
- Node.js v18+
- MongoDB (local or Atlas)

### 1. Clone the repo

```bash
git clone https://github.com/jeet-systems1/shiksha.git
cd shiksha
```

### 2. Install all dependencies

```bash
npm run install-all
```

### 3. Configure environment variables

```bash
cp server/.env.example server/.env
```

Open `server/.env` and fill in:

```env
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
EMAIL_USER=your_email
EMAIL_PASS=your_email_password
```

### 4. Start development servers

```bash
npm run dev
```

| Service | URL |
|---|---|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:5000 |

---

## API Overview

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register guardian or child |
| POST | `/api/auth/login` | Login and receive JWT |
| POST | `/api/auth/forgot-password` | Send reset email |
| GET | `/api/lessons` | Get all lessons for user |
| POST | `/api/lessons` | Create a lesson (guardian) |
| GET | `/api/questions/:lessonId` | Get questions for a lesson |
| POST | `/api/questions` | Add a question (guardian) |
| GET | `/api/progress/:childId` | Get child progress |
| GET | `/api/activities` | Get activity logs |

---

## Roadmap

- [x] JWT authentication with Guardian / Child roles
- [x] Guardian code system for child onboarding
- [x] Lesson creation and management
- [x] Practice question system with instant feedback
- [x] Session time tracking
- [x] Progress dashboards
- [x] Activity logging
- [ ] AI-generated explanations for wrong answers
- [ ] Smart practice suggestions based on weak topics
- [ ] Mobile app (React Native)
- [ ] Offline mode

---

## License

MIT — free to use, modify, and distribute.

---

Built with ❤️ by **Jeet**
