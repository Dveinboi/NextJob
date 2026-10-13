# 🚀 NexJob — Two-Sided Career & Recruitment Intelligence Platform

A state-of-the-art, dual-portal job platform inspired by the visual design and UX of **Naukri.com**. Built with a decoupled architecture featuring **React.js (SPA)** on the frontend, a dedicated **Express.js REST API** on the backend, and **Supabase (PostgreSQL, Supabase Auth with Google OAuth, and Supabase Storage)** for cloud data and resume persistence.

---

## 🌟 Executive Overview & Key Highlights

NexJob solves the common frustrations of traditional job boards:
* **For Candidates**: Eliminates repetitive form-filling. Candidates fill their professional details once and upload their PDF resume. Our **Smart Match Engine** compares their profile against job requirements to calculate an instant **Match Score (%)** and identifies missing skills. Candidates apply with **1-Click Fast Apply** and monitor their application through a real-time status tracker.
* **For Recruiters**: Provides a command center with **interactive analytics graphs** (applicants per role, daily trends, status breakdown), candidate pipeline management with slide-over in-browser resume inspection, and one-click status transitions (`Under Review`, `Shortlisted`, `Accepted`, `Rejected`) that trigger live notifications for candidates.

---

## 🏗️ Architecture & Technology Stack

```
c:\Job-Portal/
├── frontend/                  # React.js 18 + Vite + Tailwind CSS v4
│   ├── src/
│   │   ├── components/       # NaukriJobView, NaukriProfile, RecruiterDashboard,
│   │   │                     # RecruiterApplicants, RecruiterPostJob, SeekerApplications,
│   │   │                     # OneClickApplyModal, JobDetailsModal, WelcomeOnboarding, Navbar
│   │   ├── context/          # AuthContext (Google OAuth, Sessions, Role Management)
│   │   ├── services/         # API Service Client
│   │   ├── supabaseClient.js # Supabase JS SDK
│   │   └── App.jsx           # Dual-Portal Orchestrator
│   └── package.json
├── backend/                   # Standalone Express.js REST API (Port 5000)
│   ├── src/
│   │   ├── config/           # Supabase Cloud Client
│   │   ├── middleware/       # JWT Auth & Role Authorization Middleware
│   │   ├── utils/            # Match Scoring Engine (% Fit & Skill Gap)
│   │   ├── controllers/      # Jobs, Profiles, Applications, Analytics, Notifications
│   │   ├── routes/           # REST API Endpoints (/api/*)
│   │   └── server.js         # Server bootstrap
│   └── package.json
├── supabase/
│   └── schema.sql            # PostgreSQL tables, RLS policies, triggers & storage
└── package.json              # Root orchestrator ("npm run dev" boots both concurrently)
```

### Tech Stack Breakdown:
* **Frontend**: **React.js 18**, **Vite**, **Tailwind CSS v4**, **Recharts** (analytics graphs), **Lucide React** (icons).
* **Backend**: **Node.js**, **Express.js**, **Multer** (memory storage for resumes), **CORS**, **Morgan**.
* **Database & Auth**: **Supabase** (PostgreSQL tables: `profiles`, `jobs`, `applications`, `bookmarks`, `notifications`).
* **Authentication**: **Supabase Auth** with **Google OAuth 2.0** and Email/Password.
* **File Storage**: **Supabase Storage** (`resumes` bucket) for PDF CV uploads with public & secure access.

---

## 🎯 Core Features & User Journeys

### 1. Dual-Portal System with 1-Click Role Switching
* Toggle between **Candidate Mode** and **Recruiter Mode** using the role switcher in the top navigation bar.
* Role state persists across reloads via `localStorage` and Supabase profile synchronizations.

---

### 2. Job Seeker Portal (*Naukri.com Style*)

#### A. Initial Onboarding Wizard
* Tells candidates what the platform does.
* Prompts them to select preferred career domains (e.g., *Frontend Developer, Backend Engineer, Full Stack, AI/ML, DevOps, UI/UX*) and primary skills.

#### B. Unified Profile & Resume Manager (*Fill Once, Apply Everywhere*)
* **Completeness Meter**: Dynamic progress bar (e.g. `95% Complete`).
* **Resume Manager**: Upload PDF resumes directly to **Supabase Storage**. View in-browser preview or download at any time.
* **Skills Cloud**: Add and remove technical skills with a single click.
* **Stored Details**: Professional headline, total experience in years, current employer, expected compensation, preferred location, and bio.

#### C. Smart Job Match Engine
* Compares candidate skills, experience, and target roles against job specifications using a weighted algorithm:
  $$\text{Match Score} = (\text{Skills Overlap} \times 0.60) + (\text{Role Match} \times 0.25) + (\text{Experience Fit} \times 0.15)$$
* Displays visual badges: 🔥 **95% Match (Strong Fit)**, **72% Match**, etc.
* **Skill Gap Indicator**: Highlights matching skills in green and missing skills in amber (e.g., *"Skill gap: add Docker, AWS to boost match"*).

#### D. 1-Click Fast Apply
* Candidates click **"1-Click Apply"** on any job card.
* A confirmation modal displays their attached resume and profile summary.
* Submits instantly with zero repetitive form-filling.

#### E. Live Application Progress Tracker
* Real-time visual pipeline: `Applied 📨` ➔ `Under Review 🔍` ➔ `Shortlisted 🎉` ➔ `Accepted 🚀 / Rejected ✕`.
* Displays recruiter feedback notes and timestamps.
* Notification bell updates dynamically with in-app alerts whenever a recruiter changes the status.

---

### 3. Recruiter Portal

#### A. Interactive Analytics Dashboard (Recharts)
* **KPI Metrics**: Active Roles, Total Applicants, Under Review, Shortlisted, Hired.
* **Bar Chart**: Total number of applicants per individual job role.
* **Area Chart**: Daily candidate application volume timeline.
* **Donut Chart**: Pipeline distribution (Under Review vs Shortlisted vs Rejected).

#### B. Job Posting Studio
* Create openings with title, company, required skill tags, salary min/max, job type (Full Time, Remote, Contract, Internship), vacancies, location, deadline, and detailed description.

#### C. Candidate Pipeline & Resume Inspector
* Filter applicants by job opening.
* Review candidate profile details: name, contact info, headline, experience, and skills.
* **Inspect Resume**: Instant slide-over PDF preview.
* **Match Score Badge**: Identifies the highest-fitting candidates.
* **One-Click Decision Actions**:
  * 🔍 **Mark Under Review** *(dispatches notification to candidate)*
  * ⭐ **Shortlist**
  * 🚀 **Accept / Offer**
  * ✕ **Reject**

#### D. Candidate Comparison Studio & Bulk Shortlisting Engine
* **Side-by-Side Comparison Arena**: Compare up to **3 applicants** simultaneously.
  * **Skills Matrix Comparison**: Direct side-by-side alignment of candidate skills against required skills, highlighting matched competencies (in green) and skill gaps (in amber/rose).
  * **Experience & Seniority Fit**: Compares total years of experience, current roles, and requirement thresholds.
  * **Compensation & Logistics**: Compares expected salary against job budget, notice periods, and preferred work mode.
  * **Match Score Breakdown**: Visual bar showing skills (60%), role (25%), and experience (15%) weights.
  * **Top Fit Award**: Real-time 🏆 trophy badge on the highest scoring candidate.
* **Top Candidate Ranking Leaderboard**:
  * Automatically ranks all incoming applicants by AI Match Score from highest to lowest.
  * **Preset Selectors**: One-click select **Top 10**, **Top 50**, **Top 100**, or **All**.
  * **Bulk Shortlisting & Status Actions**: One-click bulk shortlist button (`Top 10`, `Top 50`, `Top 100`) or custom multi-selection to update status, insert audit history, and notify all candidates at once.

---

## 🎨 Naukri.com Layout Replication

The interface replicates the layout from the official Naukri Campus platform:
1. **Header (Navbar)**:
   * Blue `naukri campus` brand icon and typography.
   * Links: `Opportunities`, `My Profile`, `Applications`.
   * Centered rounded search pill with circular blue search icon button.
   * Notification bell with count badge (`9`).
   * Circular user avatar with indicator badge (`2`).
2. **Left Main Column**:
   * Header Card: Title (`SDE -2`), company name, star rating (`★ 3.6`), reviews link, experience (`0 - 5 years`), salary (`PA / Not Disclosed`), location, `Save` button, solid blue `Apply` pill button, and `✔ Follow Company` checkbox.
   * Highlights Box: Key responsibilities, job category, and criteria checkmarks (`✔ Early Applicant`, `✔ Keyskills`, `✔ Location`, `✔ Work Experience`).
   * Description: Full role description, responsibilities, and required skill chips.
3. **Right Sidebar**:
   * `Jobs you might be interested in` list with company logos and quick metadata. Click any card to load the job in the main view.
   * `Reviews` card with star rating, Likes, Dislikes, and review links.
   * `Follow Company` warm gold card with `+ Follow` button and follower count.

---

## ⚡ Getting Started & Quickstart

### Prerequisites
* **Node.js**: v18+ (Tested on v24.15.0)
* **npm**: v9+ (Tested on v11.12.1)

### 1. Installation
In the project root directory (`c:\Job-Portal`):
```bash
npm install
```



### 4. Running the Project
Start both the Express backend and React frontend concurrently:

```bash
npm run dev
```

* **Frontend App**: `http://localhost:5173`
* **Backend API**: `http://localhost:5000/api`
* **API Health Check**: `http://localhost:5000/api/health`

---

## 🔒 Security & Best Practices
* **No Plaintext Passwords**: Managed securely via Supabase Auth with bcrypt hashing and JWT tokens.
* **Row Level Security (RLS)**: Enforced in PostgreSQL so candidates can only view their own applications, while recruiters can only manage applications for their posted jobs.
* **Persistent Sessions**: Uses `supabase.auth.onAuthStateChange` to prevent session loss on page refreshes.
* **Cloud File Storage**: Resumes are uploaded to Supabase Storage buckets, avoiding ephemeral local disk writes.
