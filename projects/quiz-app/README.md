# 🧠 QuizMaster — Interactive Quiz Platform

> A production-ready, full-stack quiz platform with real-time multiplayer, analytics, and gamification.

---

## ✨ Features

### 🔐 Authentication & Users
- JWT-based login/register with secure password hashing (bcrypt)
- Google OAuth 2.0 integration
- Three roles: **Player**, **Quiz Creator**, **Admin**
- User profiles with avatars, bios, and stats

### 📝 Quiz Management
- Create quizzes with title, description, category, difficulty, and tags
- 4 question types: **MCQ**, **Multi-correct**, **True/False**, **Fill-in-the-blank**
- Per-question and per-quiz timers
- Image/video media in questions (Cloudinary)
- Draft → Published workflow
- Shareable quiz links via unique tokens

### 🎮 Quiz Attempt System
- Shuffle questions and options (configurable)
- Real-time countdown timer with color feedback
- Instant feedback toggle (see correct answer immediately)
- Auto-submit when timer expires
- Tab-switch detection (anti-cheat)
- Score calculation with partial points

### 🏆 Leaderboard & Gamification
- Global leaderboard (All-time, Weekly, Daily)
- Per-quiz leaderboard
- Badges & achievements (First Quiz, Perfect Score, Speed Demon, Streaks)
- Daily streak system
- Score sharing

### 📊 Analytics Dashboard
- Accuracy trends (chart over time)
- Category performance breakdown
- Time analysis
- Recent activity feed
- Admin: platform-wide statistics

### ⚡ Advanced Features
- **Real-time multiplayer** quiz rooms (Socket.IO)
- **Certificate generation** (PDF via PDFKit)
- Bookmark/favorite quizzes
- PWA support (offline mode via service worker)
- Dark mode + Light mode

---

## 🛠️ Tech Stack

| Layer | Tech |
|-------|------|
| **Frontend** | React 18, Vite, Tailwind CSS, Framer Motion, Recharts |
| **Backend** | Node.js, Express.js |
| **Database** | MongoDB (Mongoose) |
| **Auth** | JWT, bcrypt, Google OAuth |
| **Real-time** | Socket.IO |
| **Caching** | Redis (optional) |
| **File Upload** | Cloudinary, Multer |
| **PDF** | PDFKit |
| **Deployment** | Vercel (frontend), Render (backend), MongoDB Atlas |

---

## 📁 Folder Structure

```
quiz-app/
├── frontend/               # React + Vite app
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Route-level page components
│   │   ├── contexts/       # Auth, Theme, Toast contexts
│   │   ├── hooks/          # Custom React hooks
│   │   ├── services/       # Axios API service functions
│   │   └── utils/          # Helpers, formatters, constants
│   └── package.json
│
├── backend/                # Node.js + Express API
│   ├── src/
│   │   ├── controllers/    # Route handler logic
│   │   ├── models/         # Mongoose schemas
│   │   ├── routes/         # Express router definitions
│   │   ├── middleware/     # Auth, roles, rate-limit, errors
│   │   └── utils/          # JWT, email, certificates, Socket.IO
│   └── package.json
│
└── docs/
    ├── API.md              # Full API reference
    └── SETUP.md            # Detailed setup guide
```

---

## 🚀 Quick Setup

### Prerequisites
- Node.js >= 18
- MongoDB (local or Atlas)
- Redis (optional)

### Backend

```bash
cd projects/quiz-app/backend
npm install
cp .env.example .env
# Fill in your MONGODB_URI, JWT_SECRET, and other values in .env
npm run dev
```

### Frontend

```bash
cd projects/quiz-app/frontend
npm install
cp .env.example .env
# Set VITE_API_URL=http://localhost:5000/api/v1
npm run dev
```

Open `http://localhost:3000` in your browser.

---

## 🌐 Deployment

### Frontend → Vercel
```bash
npm run build
# Deploy the dist/ folder to Vercel
```

### Backend → Render
1. Create a new Web Service on Render
2. Connect your GitHub repository
3. Set Root Directory: `projects/quiz-app/backend`
4. Build Command: `npm install`
5. Start Command: `npm start`
6. Add all environment variables from `.env.example`

### Database → MongoDB Atlas
1. Create a free cluster at cloud.mongodb.com
2. Get the connection string
3. Set `MONGODB_URI` in your backend environment variables

---

## 📡 API Reference

Base URL: `http://localhost:5000/api/v1`

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/register` | Create account |
| POST | `/auth/login` | Get JWT token |
| POST | `/auth/google` | Google OAuth |
| GET | `/auth/me` | Get current user |

### Quizzes
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/quizzes` | Browse quizzes (paginated) |
| POST | `/quizzes` | Create a quiz |
| GET | `/quizzes/:id` | Get quiz details |
| PUT | `/quizzes/:id` | Update quiz |
| DELETE | `/quizzes/:id` | Delete quiz |
| POST | `/quizzes/:id/bookmark` | Toggle bookmark |

### Attempts
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/attempts/start` | Start a quiz attempt |
| POST | `/attempts/:id/submit` | Submit answers |
| GET | `/attempts` | Get user's history |

### Leaderboard
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/leaderboard` | Global rankings |
| GET | `/leaderboard/quiz/:id` | Quiz-specific ranks |

> See [docs/API.md](./docs/API.md) for full API documentation.

---

## 📸 Screenshots

> *Screenshots will be added after deployment.*

| Page | Description |
|------|-------------|
| Home | Animated landing page with feature highlights |
| Dashboard | Stats, charts, recent activity |
| Quiz Browser | Search + filter quizzes |
| Quiz Play | Timer, progress, instant feedback |
| Results | Score circle, answer review |
| Leaderboard | Podium + full rankings table |

---

## 🔮 Future Improvements

- [ ] AI-generated quiz questions (OpenAI API)
- [ ] Hindi language support (i18n)
- [ ] Mobile app (React Native)
- [ ] Question import from CSV/JSON
- [ ] Team/group quiz mode
- [ ] Scheduled quiz events

---

## 🤝 Contributing

Pull requests are welcome. For major changes, please open an issue first.

---

*Built by Abhinay Yadav · CS-2341601 · IILM-GN*
