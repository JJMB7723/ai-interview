# HireSense AI - Full-Stack Recruitment & Assessment Platform

HireSense AI is a state-of-the-art, recruiter-level SaaS platform designed to automate applicant screening, resume analysis, coding assessments, and mock interviews using the Gemini AI API. It features a modern, glassmorphic UI styled with Tailwind CSS, micro-animations via Framer Motion, and a Django REST Framework backend backed by MySQL database storage.

---

## Technical Stack
- **Frontend**: React.js (Vite) + Tailwind CSS + Framer Motion + Recharts + Lucide Icons + Axios + React Router DOM.
- **Backend**: Django 5 + Django REST Framework + SimpleJWT Authentication + PyMySQL.
- **AI Engine**: Gemini Pro (Google Generative AI) for Resume parsing, ATS scoring, Question generation, and Technical answer evaluation.
- **Database**: MySQL.

---

## Directory Structure
```
AI interview/
├── backend/                  # Django REST Framework backend application
│   ├── accounts/             # User profiles, JWT authentications, and custom permissions
│   ├── candidates/           # Candidate profile details
│   ├── hr/                   # HR profile details
│   ├── resumes/              # Resume parsing, Gemini ATS audits, and file storage
│   ├── assessments/          # Coding assessment editor configurations & compiler reviews
│   ├── interviews/           # AI Mock interviews & Live scheduled meeting endpoints
│   ├── analytics/            # Recruiter aggregation metrics & candidate performance trends
│   ├── notifications/        # Log of email notification alerts
│   ├── hiresense/            # Main project configurations and routers
│   └── manage.py             # Django admin CLI
└── frontend/                 # React.js Vite single page application
    ├── src/
    │   ├── components/       # Reusable components (e.g. ProtectedRoute)
    │   ├── context/          # Auth Context providers managing JWT local state
    │   ├── layouts/          # Responsive DashboardLayout structures
    │   ├── pages/            # Candidate & Recruiter dashboard panels
    │   ├── services/         # Axios API interceptors configuration
    │   ├── main.jsx          # DOM rendering entry-point
    │   ├── App.jsx           # App routing tables
    │   └── index.css         # Core CSS theme custom tokens definitions
    ├── package.json          # Node dependencies
    └── vite.config.js        # Vite build tool settings
```

---

## Local Setup & Installation

### Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create and activate a Python virtual environment:
   ```bash
   python -m venv venv
   # On Windows:
   venv\Scripts\activate
   # On macOS/Linux:
   source venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Create a `.env` file in the `backend/hiresense/` directory and configure the environment variables:
   ```env
   SECRET_KEY=your-django-secret-key
   DATABASE_URL=mysql://root:password@host:port/database_name
   GEMINI_API_KEY=your-google-gemini-api-key
   EMAIL_HOST_USER=your-smtp-email@gmail.com
   EMAIL_HOST_PASSWORD=your-smtp-app-password
   ```
5. Apply database migrations:
   ```bash
   python manage.py makemigrations
   python manage.py migrate
   ```
6. Run the local backend API server:
   ```bash
   python manage.py runserver
   ```

### Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd ../frontend
   ```
2. Install npm dependencies:
   ```bash
   npm install
   ```
3. Run the Vite local development server:
   ```bash
   npm run dev
   ```
4. Build for production compilation:
   ```bash
   npm run build
   ```

---

## Running Backend Test Suite
HireSense AI includes 18 automated unit tests covering JWT authentication limits, candidate resume parsing pipelines, ATS grading boundaries, mock interview QA loops, live schedulers, and recruiter dashboard aggregations.

Run tests using the following command inside the `backend/` directory:
```bash
python manage.py test --noinput
```

---

## Authors & Contributors
Developed as a production-grade full-stack recruitment tool. Powered by Google Gemini.
