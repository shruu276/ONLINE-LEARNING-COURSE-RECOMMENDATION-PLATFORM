# AuraLearn - Personalized Online Learning & Course Recommendation Platform

AuraLearn is a full-stack learning management system (LMS) and personalized course recommendation engine. Designed for modern students and EdTech systems, it utilizes a hybrid recommendation model combining **content-based Jaccard similarity**, **skill-gap analysis**, and **collaborative co-occurrence filtering** to suggest matching courses for learners based on their selected interests, current skills, and the behavioral patterns of other students.

---

## 📖 Project Overview & Problem Statement

### The Problem
Traditional e-learning platforms often leave students overwhelmed by choice. With thousands of available courses, learners frequently suffer from decision paralysis, enrolling in courses that do not align with their career goals, or fail to address the specific "skill gaps" required to bridge the distance between their current competencies and desired expertise.

### The Solution
AuraLearn fixes this by making **discovery and personalization** the center of the learning workflow. By tracking user interests, cataloging course skill coverages, and analyzing cross-enrollment co-occurrences ("other students also enrolled in..."), it suggests highly relevant courses, guides students through active learning milestones (lessons + quizzes), and updates feeds dynamically.

---

## 🛠️ Tech Stack

- **Frontend**: React.js (Vite), Tailwind CSS (Utility-first and Glassmorphism styling), Lucide Icons, React Router DOM.
- **Backend**: Node.js, Express.js (RESTful APIs, routing structure, JWT verification middleware).
- **Database**: MongoDB & Mongoose schemas (Normalized User, Course, Enrollment, and Interaction logs).
- **Security**: JSON Web Tokens (JWT), BCryptJS password hashing.

---

## 🧬 Hybrid Recommendation Logic

The platform's recommendation engine employs three cooperative scoring strategies to generate the dashboard home feed:

1. **Category & Topic Intersection**: Checks the student's selected interests (e.g. AI, Web Dev) against course categories. A direct match grants a base boost score of `+5`.
2. **Jaccard Content Similarity**: Calculates the ratio of shared tag intersections to overall tag unions between course metadata and user profile preferences.
3. **Skill-Gap Analytics**: Compares the course's `skillsCovered` against the student's current `skills` array. If the course bridges missing skills matching the user's category interests, it boosts the course proportional to the missing skills covered.
4. **Collaborative Filtering (Co-occurrence)**: Analyzes what other courses are enrolled in by learners who shared enrollments with the current user. If Bob and Charlie both enroll in Course A, and Charlie also enrolls in Course B, Bob receives a recommendation score boost for Course B.
5. **Cold-Start Fallback**: If the student is new and has no history or selected interests, the engine aggregates overall course enrollment counts to present the platform's trending courses.

---

## 🏗️ Project Architecture

```text
               +----------------------------------------+
               |           React SPA Client             |
               |  (Dashboard, Catalog, Player, Profile) |
               +-------------------+--------------------+
                                   |
                         JSON API (Over HTTP)
                                   |
                                   v
               +-------------------+--------------------+
               |          Express REST Server           |
               |   (Auth, Progress, Reco, Enroll API)   |
               +---------+--------------------+---------+
                         |                    |
                 Mongoose Models       Runs Hybrid Reco
                         |             Algorithm (In-Memory)
                         v                    v
               +---------+--------------------+---------+
               |             MongoDB                    |
               |  (Users, Courses, Enrollments, Logs)   |
               +----------------------------------------+
```

### API Routing Flow
1. **Student Registration / Profile Update**: User defines interests (e.g., Web Development) and skills (e.g., HTML, CSS).
2. **LMS Player & Watch Log**: When lessons are marked complete, progress triggers update. Passed quizzes write `quiz_pass` interactions.
3. **Recommendation Pipeline**: `/reco/dashboard` scans Interaction collections, compares skill sets, sorts candidate courses, and updates feeds.

---

## 📂 Folder Structure

```text
online-learning-platform/
│
├── client/                     # Frontend Application
│   ├── public/                 # Static assets
│   ├── src/
│   │   ├── components/         # Common UI components (Navbar, CourseCard)
│   │   ├── context/            # Authentication State provider (AuthContext)
│   │   ├── pages/              # Router screens (Catalog, Dashboard, CourseDetail, Profile)
│   │   ├── services/           # Fetch helper connecting client with REST API
│   │   ├── App.jsx             # Routes wrapper and guard controller
│   │   ├── index.css           # Global CSS (fonts, Tailwind & glassmorphism variables)
│   │   └── main.jsx            # DOM renderer mount point
│   ├── index.html              # HTML shell template
│   ├── tailwind.config.js      # Styling configuration
│   ├── postcss.config.js       # CSS preprocessor settings
│   ├── vite.config.js          # Vite build options
│   └── package.json            # Client dependencies
│
├── server/                     # Backend API
│   ├── config/                 # DB connectors (Mongoose config)
│   ├── controllers/            # Controller layers (Auth, Course, Enrollment, Reco, Progress)
│   ├── middleware/             # JWT auth validation gates
│   ├── models/                 # Database Schemas (User, Course, Enrollment, Interaction)
│   ├── routes/                 # Express route entry points
│   ├── scripts/                # Database seeder (seed.js)
│   ├── utils/                  # Recommendation engine algorithm (recoEngine.js)
│   ├── index.js                # App entry point
│   ├── .env                    # Active environment configs
│   ├── .env.example            # Environment variables example template
│   └── package.json            # Server dependencies
│
└── README.md                   # Platform documentation
```

---

## 🚀 Installation & Running Guide

### Prerequisites
- Node.js installed (v16+)
- Local MongoDB server running on standard port `27017` (or a MongoDB Atlas connection string).

### Setup Server
1. Navigate to the server folder:
   ```bash
   cd server
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy environment configuration:
   ```bash
   cp .env.example .env
   ```
4. Seed the database with courses, mock users, and collaborative interactions:
   ```bash
   npm run seed
   ```
5. Start the backend in development mode:
   ```bash
   npm run dev
   ```
   *The Express server will start running on [http://localhost:5000](http://localhost:5000).*

### Setup Client
1. Open a new terminal and navigate to the client folder:
   ```bash
   cd client
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   *The React app will launch on [http://localhost:3000](http://localhost:3000).*

---

## 📝 API Endpoints Summary

### Authentication (`/api/auth`)
- `POST /register` : Register a student and define interests/skills.
- `POST /login` : Authenticate user & retrieve JWT token.
- `GET /me` : Fetch authenticated user profile details *(Protected)*.
- `PUT /profile` : Update interests and current skill set *(Protected)*.

### Catalog (`/api/courses`)
- `GET /` : Browse courses with search query (`q`), category, and level filters.
- `GET /:id` : Get detailed course syllabus, lessons, and quizzes *(Protected)*.

### Enrollments (`/api/enrollments`)
- `POST /` : Enroll user in a course by course ID *(Protected)*.
- `GET /` : Retrieve enrolled courses for the logged-in student *(Protected)*.

### Progress & Quizzes (`/api/progress`)
- `POST /lesson` : Mark a syllabus lesson as completed *(Protected)*.
- `POST /quiz` : Grade a lesson multiple-choice quiz submission *(Protected)*.

### Recommendations (`/api/reco`)
- `GET /dashboard` : Retrieve personalized course recommendations *(Protected)*.
- `GET /similar/:courseId` : Retrieve relative recommendations ("Because you watched...") *(Protected)*.
- `GET /skill-gap` : Suggest courses covering skills missing from the user's profile *(Protected)*.

---

## 🎯 Learning Outcomes & Proof of Work
- **Hybrid Recommendations**: Implementing collaborative co-occurrence counts and Jaccard similarity indices in Express.
- **LMS Player & Milestones**: Creating reactive lesson playlists, tracking complete percentages, and validating quiz results.
- **RESTful API Design**: Creating endpoints with strict JWT route guards, population queries, and input validation.
- **Glassmorphism CSS Design**: Crafting aesthetic dark themes using responsive CSS grids and Tailwind CSS tokens.
