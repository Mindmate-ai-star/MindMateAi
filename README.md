# 🧠 MindMate AI – Personal AI Wellness Companion

<div align="center">

**A premium, full-stack wellness platform powered by AI — helping users track emotions, manage stress, set fitness goals, and receive personalized diagnostic insights.**

[![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React_19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Google Gemini](https://img.shields.io/badge/Google_Gemini-4285F4?style=for-the-badge&logo=google&logoColor=white)](https://ai.google.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)](LICENSE)

</div>

---

## ✨ Overview

MindMate AI is a sleek, glassmorphic wellness platform modeled on premium tools like **Calm** and **Stripe**. It moves beyond the generic "chatbot clone" aesthetic to deliver a visually rich, interactive experience powered by:

- 🤖 **Google Gemini AI** for structured wellness analysis
- 📊 **Predictive ML models** (scikit-learn) for burnout forecasting
- 🎨 **Glassmorphic UI** with Framer Motion animations and an interactive 3D Spline companion
- 🔐 **JWT authentication** for secure user sessions

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────┐
│                    Frontend (React)                  │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌────────┐ │
│  │ Landing  │ │Onboarding│ │Dashboard │ │Modules │ │
│  │  Page    │ │  Flow    │ │& Journal │ │(8 cats)│ │
│  └──────────┘ └──────────┘ └──────────┘ └────────┘ │
│  Tailwind CSS · Framer Motion · Recharts · Spline   │
└──────────────────────┬──────────────────────────────┘
                       │ REST API (JSON)
┌──────────────────────▼──────────────────────────────┐
│                   Backend (FastAPI)                   │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌────────┐ │
│  │   Auth   │ │ AI Engine│ │Analytics │ │  CRUD  │ │
│  │  (JWT)   │ │ (Gemini) │ │(sklearn) │ │  APIs  │ │
│  └──────────┘ └──────────┘ └──────────┘ └────────┘ │
│  SQLAlchemy · Pydantic v2 · Pandas · NumPy          │
└──────────────────────┬──────────────────────────────┘
                       │
              ┌────────▼────────┐
              │  SQLite / Postgres │
              └─────────────────┘
```

---

## 🚀 Features

### 🎯 Core Platform
| Feature | Description |
|---|---|
| **Onboarding Journey** | Interactive flow across 8 wellness categories with a 3D Spline robot companion |
| **AI Wellness Analysis** | Structured JSON insights — wellness scores, stress indicators, actionable steps |
| **Predictive Forecasting** | 3-day wellness score prediction via Linear Regression with burnout alerts |
| **Analytics Dashboard** | Recharts area/line/pie/bar visualizations for mood trends & stress patterns |
| **Journal System** | Daily journaling with AI-powered sentiment analysis |

### 🧩 Specialized Wellness Modules

| Module | Key Tools |
|---|---|
| 💼 **Career & Job Stress** | Burnout scale calculator, target planner |
| 📚 **Study Pressure** | Pomodoro focus timer, academic task tracker |
| 🏋️ **Weight & Fitness** | Caloric tracker, daily hydration logger (+250ml) |
| 😰 **Anxiety & Stress** | Box breathing animation (inhale/hold/exhale/hold), sensory grounding |
| 💕 **Relationships** | Empathy dialogue simulator |
| 🌙 **Sleep Problems** | Ambient sleep waves generator (pink/ocean noise), bedtime checklist |
| ⚡ **Productivity** | Blocker audit logs |
| 📝 **Other Concerns** | Open-ended wellness journaling |

### 🎨 Visual Design
- **Glassmorphic UI** with spotlight effects and frosted-glass cards
- **3D Interactive Spline Robot** as the AI companion visual
- **Canvas-based fallback hologram** — an animated 3D rotating orb for offline/slow connections
- **Framer Motion** page transitions and micro-animations

---

## 📂 Project Structure

```
flexi/
├── backend/
│   ├── main.py              # FastAPI app entry point & all route handlers
│   ├── models.py            # SQLAlchemy ORM models (User, JournalEntry, etc.)
│   ├── schemas.py           # Pydantic v2 request/response schemas
│   ├── database.py          # Database engine & session config
│   ├── auth.py              # JWT token creation & verification
│   ├── config.py            # Environment variable loading
│   ├── ai_service.py        # Gemini AI integration + local fallback heuristics
│   ├── analytics_service.py # Scikit-learn predictions & Pandas correlations
│   ├── requirements.txt     # Python dependencies
│   └── test_api.py          # Automated backend test suite
│
├── frontend/
│   ├── index.html           # Vite HTML entry point
│   ├── src/
│   │   ├── App.tsx          # React Router configuration
│   │   ├── main.tsx         # React DOM entry
│   │   ├── index.css        # Global styles
│   │   ├── App.css          # App-level styles
│   │   ├── components/
│   │   │   ├── Layout.tsx   # App shell (sidebar, header)
│   │   │   └── ui/
│   │   │       ├── card.tsx      # Glassmorphic card component
│   │   │       ├── spotlight.tsx # Mouse-tracking spotlight effect
│   │   │       └── splite.tsx    # 3D Spline robot + hologram fallback
│   │   ├── pages/
│   │   │   ├── Landing.tsx      # Public landing page
│   │   │   ├── Onboarding.tsx   # Category selection wizard
│   │   │   ├── Dashboard.tsx    # Main wellness dashboard
│   │   │   ├── Journal.tsx      # AI-analyzed journal
│   │   │   ├── Analytics.tsx    # Data visualizations
│   │   │   ├── Login.tsx        # Authentication
│   │   │   ├── Register.tsx     # User registration
│   │   │   └── modules/         # 8 specialized wellness modules
│   │   └── services/            # API client utilities
│   ├── package.json
│   ├── tailwind.config.js
│   ├── vite.config.ts
│   └── tsconfig.json
│
├── package.json             # Root-level workspace scripts
├── mindmate.db              # SQLite database (auto-generated)
└── README.md
```

---

## 🛠️ Tech Stack

### Frontend
| Technology | Purpose |
|---|---|
| **React 19** | UI framework |
| **TypeScript** | Type safety |
| **Vite** | Build tool & dev server |
| **Tailwind CSS 3** | Utility-first styling |
| **Framer Motion** | Page transitions & animations |
| **Recharts** | Data visualization charts |
| **Lucide React** | Icon library |
| **Spline** | 3D interactive robot companion |
| **React Router DOM 7** | Client-side routing |

### Backend
| Technology | Purpose |
|---|---|
| **FastAPI** | High-performance async REST API |
| **SQLAlchemy 2** | ORM for database operations |
| **Pydantic v2** | Request/response validation |
| **python-jose** | JWT authentication tokens |
| **Google Generative AI** | Gemini-powered wellness analysis |
| **scikit-learn** | Predictive wellness modeling |
| **Pandas / NumPy** | Data analysis & correlations |
| **SQLite** | Default database (PostgreSQL supported) |

---

## ⚡ Quick Start

### Prerequisites

- **Python 3.10+**
- **Node.js 18+**
- **npm** or **yarn**

### 1️⃣ Clone the Repository

```bash
git clone https://github.com/shivamBhela/flexiProject.git
cd flexiProject
```

### 2️⃣ Backend Setup

```bash
cd backend

# Create and activate virtual environment
python -m venv venv
source venv/bin/activate        # Linux/macOS
# venv\Scripts\activate         # Windows

# Install dependencies
pip install -r requirements.txt
```

**Configure environment variables** (optional — create a `.env` file in the project root):

```ini
GEMINI_API_KEY=your_gemini_api_key
# DATABASE_URL=postgresql://user:pass@host:port/dbname   # defaults to SQLite
```

> **Note:** The AI analysis engine works without a Gemini API key — it automatically falls back to a built-in keyword-based heuristics model.

**Start the backend server:**

```bash
# From the project root directory
uvicorn backend.main:app --reload --port 8000
```

The API will be available at `http://localhost:8000`
Swagger docs at `http://localhost:8000/docs`

### 3️⃣ Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The frontend will be available at `http://localhost:5173`

### 4️⃣ One-Command Start (Both Servers)

From the project root:

```bash
npm run install:all    # Install all dependencies
npm run dev            # Start both frontend & backend concurrently
```

---

## 🧪 Testing

Run the automated test suite to verify backend functionality:

```bash
python backend/test_api.py
```

This validates:
- Database ORM mappings
- API endpoint responses
- Scikit-learn analytical model accuracy
- Authentication flow

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/auth/register` | Create a new user account |
| `POST` | `/api/auth/login` | Authenticate and receive JWT |
| `GET` | `/api/profile` | Get current user profile |
| `POST` | `/api/journal` | Create a journal entry |
| `GET` | `/api/journal` | List journal entries |
| `POST` | `/api/analyze` | AI wellness analysis |
| `GET` | `/api/analytics` | Analytics & predictions |
| `POST` | `/api/onboarding` | Save onboarding selections |

> Full interactive API docs available at `/docs` when the backend is running.

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License.

---

<div align="center">

**Built with ❤️ using React, FastAPI, and Google Gemini AI**

</div>
