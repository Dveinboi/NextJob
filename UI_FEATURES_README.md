# 🎨 NaukriPro — Complete UI Implementation & Feature Documentation

> **Note**: This document provides a detailed breakdown of all implemented UI screens, components, workflows, and interactive features across the **NaukriPro** dual-portal platform. The original [`README.md`](file:///c:/Job-Portal/README.md) remains unchanged.

---

## 📋 Table of Contents
1. [Platform Design Philosophy & Aesthetics](#-platform-design-philosophy--aesthetics)
2. [Complete UI Screen Showcase (12 Screens)](#-complete-ui-screen-showcase-12-screens)
   - [Screen 1: Welcome & Authentication Gateway](#screen-1-welcome--authentication-gateway)
   - [Screen 2: Role Onboarding & Profile Setup Wizard](#screen-2-role-onboarding--profile-setup-wizard)
   - [Screen 3: Candidate Dashboard](#screen-3-candidate-dashboard)
   - [Screen 4: Explore Jobs & Intelligent Directory](#screen-4-explore-jobs--intelligent-directory)
   - [Screen 5: Job Detail Page (Campus / Corporate Style)](#screen-5-job-detail-page-campus--corporate-style)
   - [Screen 6: Application Status Pipeline Tracker](#screen-6-application-status-pipeline-tracker)
   - [Screen 7: Recruiter Analytics Command Center](#screen-7-recruiter-analytics-command-center)
   - [Screen 8: Job Posting Studio](#screen-8-job-posting-studio)
   - [Screen 9: Candidate Pipeline Table (CRM)](#screen-9-candidate-pipeline-table-crm)
   - [Screen 10: In-Browser Resume Inspector](#screen-10-in-browser-resume-inspector)
   - [Screen 11: Profile & Settings Studio (Mandatory Verification)](#screen-11-profile--settings-studio-mandatory-verification)
   - [Screen 12: Real-time Notifications Drawer](#screen-12-real-time-notifications-drawer)
3. [Global Components & Modals](#-global-components--modals)
   - [1-Click Fast Apply Modal](#1-click-fast-apply-modal)
   - [Unified Top Navigation Header](#unified-top-navigation-header)
   - [Role-Adaptive Left Workspace Sidebar](#role-adaptive-left-workspace-sidebar)
4. [Strict Data & Security Policies](#-strict-data--security-policies)
5. [User Journey Workflows](#-user-journey-workflows)
   - [Job Seeker Experience](#1-job-seeker-experience)
   - [Recruiter Experience](#2-recruiter-experience)
6. [Technology Stack Reference](#-technology-stack-reference)

---

## 💎 Platform Design Philosophy & Aesthetics

NaukriPro is built to mirror the trusted, clean, and professional visual language of **Naukri.com** with modern design standards:
- **Clean Bright White Theme**: High-contrast, pristine white canvases (`#FFFFFF`) layered over subtle cool-slate backdrops (`#F8FAFC`).
- **Zero Solid Box Artifacts**: Clean SVG/PNG onboarding illustrations with transparent alpha channels (no white rectangular box wrappers).
- **Curated Color Hierarchy**: Naukri Royal Blue (`#2563EB`) as primary brand, Emerald (`#10B981`) for matches and offers, Amber (`#F59E0B`) for reviews, and Rose (`#F43F5E`) for rejections.
- **Micro-Animations & Smooth Transitions**: Interactive hover states, radial gauge SVG match meters, and sliding drawers.
- **Zero Dummy Data**: Every card, metric, chart, and table is bound to live Supabase / Express APIs with clean empty states when fresh.

---

## 🖥️ Complete UI Screen Showcase (12 Screens)

### Screen 1: Welcome & Authentication Gateway
* **Component**: [`ScreenLoginWelcome.jsx`](file:///c:/Job-Portal/frontend/src/components/ScreenLoginWelcome.jsx)
* **Access**: Default entry screen for unauthenticated visitors (`http://localhost:5173/`).
* **Visual Elements & Features**:
  - **Brand Header**: Minimalist `NaukriPro` logo badge.
  - **Left Showcase Banner**: Transparent hero onboarding illustration with ambient blue glow.
  - **Feature Value Badges**:
    - ⚡ *Smart job matching*
    - 📈 *Track your applications*
    - ✅ *Get hired faster*
  - **Unified Auth Card**:
    - Animated tab switcher between **Job Seeker** and **Recruiter**.
    - Toggle between **Sign In** and **Create Account**.
    - Input fields for Full Name (signup), Email/Phone, and Password.
    - Google OAuth 2.0 1-click authentication button.
    - Real-time client-side and backend validation with error alerts.
  - **Clean State**: Completely purged of demo/mock buttons.

---

### Screen 2: Role Onboarding & Profile Setup Wizard
* **Component**: [`ScreenRoleWizard.jsx`](file:///c:/Job-Portal/frontend/src/components/ScreenRoleWizard.jsx)
* **Access**: Triggered immediately after new account registration.
* **Visual Elements & Features**:
  - **Step-by-Step Progress Bar**: Visual stepper tracking setup progress.
  - **Candidate Path**:
    - Multi-select interactive domain interest cards: *Frontend Development*, *Full Stack Development*, *AI / ML*, and *DevOps*.
  - **Recruiter Path (Mandatory Verification)**:
    - **Mandatory Company Logo**: Strictly required field with live preview. Recruiters cannot proceed without providing a valid logo URL or selecting a quick preset (Google, Amazon, Microsoft, Meta).
    - **Mandatory Company Website**: Strictly required official website domain (validated with domain checks).
    - Company Name, Designation, and Industry selector.
  - **Hero Artwork**: Clean onboarding character illustration with transparent background.

---

### Screen 3: Candidate Dashboard
* **Component**: [`ScreenCandidateDashboard.jsx`](file:///c:/Job-Portal/frontend/src/components/ScreenCandidateDashboard.jsx)
* **Access**: Default view for authenticated job seekers.
* **Visual Elements & Features**:
  - **Personalized Header**: Dynamic greeting using candidate's first name (`Hello, [Name]! 👋`).
  - **4 Live Metric Cards**:
    1. **Applications** (Emerald) — Live count of submitted jobs.
    2. **Shortlisted** (Purple) — Applications in shortlisted status.
    3. **Offers** (Orange) — Accepted offers count.
    4. **Hired** (Blue) — Closed/hired milestones.
  - **Profile Completeness Widget**:
    - Percentage score (0% – 100%) with animated gradient progress bar.
    - Quick link to edit profile if incomplete.
  - **Recent Activity Feed**:
    - Live feed of recent application status changes and recruiter interactions.
  - **"Recommended For You" Feed**:
    - Verified job cards displaying company logo, title, location, type, and required skill pills.
    - Dynamic Match Score Badge (`XX% match`).
    - 1-click **Apply** button.
    - Graceful empty state when no jobs are posted yet.

---

### Screen 4: Explore Jobs & Intelligent Directory
* **Component**: [`ScreenJobSearchListings.jsx`](file:///c:/Job-Portal/frontend/src/components/ScreenJobSearchListings.jsx)
* **Access**: Navigated via sidebar "Explore Jobs" or header search.
* **Visual Elements & Features**:
  - **Interactive Search Engine**: Search by title, keywords, skills, or company name with instant submission.
  - **Multi-Attribute Filter Toolbar**:
    - Location filter (All, Remote, San Francisco, New York, Bengaluru, etc.).
    - Experience filter (0-2 yrs, 3-5 yrs, 5+ yrs).
    - Job Type filter (Full-time, Remote, Internship, Contract).
  - **Job Listing Cards**:
    - Company logo thumbnail with fallback protection.
    - Job Title with blue hover transition.
    - Metadata row (Company, Location, Experience, Job Type, Compensation).
    - Skills tags with pill styling.
    - Dynamic % Match badge and Bookmark toggle button.
    - Quick "Apply" action button.
  - **Empty State**: Comprehensive "No openings match your search" card with 1-click "Reset Filters" action.

---

### Screen 5: Job Detail Page (Campus / Corporate Style)
* **Component**: [`ScreenJobDetailCampus.jsx`](file:///c:/Job-Portal/frontend/src/components/ScreenJobDetailCampus.jsx)
* **Access**: Clicking any job card from the dashboard or job search.
* **Visual Elements & Features**:
  - **Breadcrumb Navigation**: Back button returning to job listings.
  - **Hero Header Banner**:
    - Company logo, job title, verified company badge, location, and salary display.
    - Save bookmark button and primary "Apply Now" button.
  - **Tab Navigation**: Toggle between "Job Details" and "About Company".
  - **Job Highlights Grid**: 4 key callout boxes (Job Type, Experience, Compensation, Location).
  - **Job Description**: Full formatted role requirements and responsibilities.
  - **Required Skills Cloud**: Tagged pills for technical competencies.
  - **Match Score Radar Gauge**:
    - Circular SVG radial progress ring displaying exact candidate fit %.
    - Breakdown indicators for Skills Match and Location Match.
  - **Verified Employer Card**: Direct link to the company's official website and "+ Follow" button.

---

### Screen 6: Application Status Pipeline Tracker
* **Component**: [`ScreenApplicationStatusPipeline.jsx`](file:///c:/Job-Portal/frontend/src/components/ScreenApplicationStatusPipeline.jsx)
* **Access**: Navigated via sidebar "Applications".
* **Visual Elements & Features**:
  - **Status Filter Tabs**:
    - All, Applied, Under Review, Shortlisted, Accepted, Rejected (each with live counts).
  - **Two-Column Interactive Layout**:
    - **Left Column**: List of applied jobs with company logo, applied date, and current status pill.
    - **Right Column (Selected Detail)**:
      - Expanded application view with role title and company.
      - **Visual Progress Stepper**: 4-stage connected timeline:
        `Applied` ➔ `Under Review` ➔ `Shortlisted` ➔ `Decision (Accepted / Rejected)`
      - Stage date timestamps.
      - **Recruiter Feedback Card**: Displays notes or feedback written by the recruiter.

---

### Screen 7: Recruiter Analytics Command Center
* **Component**: [`ScreenRecruiterAnalyticsDashboard.jsx`](file:///c:/Job-Portal/frontend/src/components/ScreenRecruiterAnalyticsDashboard.jsx)
* **Access**: Default dashboard view for recruiters.
* **Visual Elements & Features**:
  - **4 Top KPI Cards**:
    - Total Applicants (Blue)
    - Hired / Accepted (Emerald)
    - Shortlisted (Amber)
    - Open Job Openings (Purple)
  - **Interactive Charts (Powered by Recharts)**:
    1. **Bar Chart (Applicants per Role)**: Displays applicant volume across all recruiter's published jobs.
    2. **Area Trend Chart**: Visualizes application velocity and submission traffic over time.
    3. **Donut / Pie Chart**: Breakdown of pipeline distribution (`Applied`, `Under Review`, `Shortlisted`, `Accepted`, `Rejected`).
  - **Live Aggregation**: Real-time queries against Supabase tables without hardcoded dummy numbers.

---

### Screen 8: Job Posting Studio
* **Component**: [`ScreenJobPostingStudio.jsx`](file:///c:/Job-Portal/frontend/src/components/ScreenJobPostingStudio.jsx)
* **Access**: Navigated via sidebar "Post a Job".
* **Visual Elements & Features**:
  - **Auto-Bound Recruiter Data**: Pre-fills verified Company Name and Mandatory Company Logo directly from the logged-in recruiter's profile.
  - **Job Specifications**:
    - Job Title, Job Type (Full-time, Remote, Hybrid, Contract).
    - Location, Experience Level (0-2 Yrs, 3-5 Yrs, 5+ Yrs).
    - Salary Range (Min & Max in INR / USD).
    - Detailed Role Description textarea.
  - **Interactive Skill Pill Creator**: Add required skills by pressing enter or clicking "+", with individual remove (X) chips.
  - **Live Preview Card**: Shows recruiters an exact real-time preview of how candidates will see the job listing before posting.
  - **Publish Action**: Validates fields and persists the opening live into the Supabase `jobs` table.

---

### Screen 9: Candidate Pipeline Table (CRM)
* **Component**: [`ScreenCandidatePipelineTable.jsx`](file:///c:/Job-Portal/frontend/src/components/ScreenCandidatePipelineTable.jsx)
* **Access**: Navigated via sidebar "Candidates".
* **Visual Elements & Features**:
  - **Status Filter Tabs**: All, Applied, Under Review, Shortlisted, Accepted.
  - **Candidate Data Table**:
    - Candidate Avatar (generated or profile photo) and full name.
    - Target job opening applied for.
    - Real-time Match Score indicator (`⚡ XX% Match`).
    - Key skills tags.
    - Application timestamp.
    - Current status badge.
    - **"View" Action Button**: Triggers the Slide-over Resume Inspector for that candidate.
  - **Clean Empty State**: Helpful inbox illustration and instructions when no candidates have applied.

---

### Screen 10: In-Browser Resume Inspector
* **Component**: [`ScreenResumeInspectorModal.jsx`](file:///c:/Job-Portal/frontend/src/components/ScreenResumeInspectorModal.jsx)
* **Access**: Triggered from the Candidate Pipeline Table when clicking "View".
* **Visual Elements & Features**:
  - **Slide-Over Drawer**: Smooth slide-in panel from the right with backdrop overlay.
  - **Header Card**:
    - Candidate avatar, verified name, match score badge, and contact bar (Email, Phone, Location, Years of Experience).
  - **Tab Navigation**: Resume, Profile, Activity.
  - **Verified Document Card**:
    - Shows uploaded resume filename.
    - Direct "View File" and "Download PDF" links pointing to the candidate's actual uploaded file.
  - **Candidate Experience & Education**:
    - Dynamically renders candidate's real headline, bio, and educational records.
  - **Key Skills Cloud**: Displays actual skills from candidate profile.
  - **Sticky Action Footer (Recruiter Decision)**:
    - ✅ **Shortlist** (Emerald button) — Updates status and triggers notifications.
    - ⏱️ **Under Review** (Blue button).
    - ❌ **Reject** (Rose outline button).

---

### Screen 11: Profile & Settings Studio (Mandatory Verification)
* **Component**: [`ScreenProfileSettings.jsx`](file:///c:/Job-Portal/frontend/src/components/ScreenProfileSettings.jsx)
* **Access**: Navigated via sidebar "Settings" / "My Profile" or top avatar.
* **Visual Elements & Features**:
  - **Candidate Profile Editor**:
    - Name, professional headline, location, email, phone number.
    - Interactive skill tag editor.
    - Stored resume management.
  - **Recruiter Profile Editor (STRICT VERIFICATION)**:
    - **Mandatory Company Logo**: Strictly required; validated on submit. Preset logo selector available (Google, Amazon, Microsoft, Meta).
    - **Mandatory Company Website**: Strictly required; validated with domain rules (`.com`, `.io`, etc.).
    - Recruiter Name, Designation, Company Name, Industry, Company Size, and Bio.
    - Live Company Card Preview showing how candidate applicants perceive the company.
  - **Success Notifications**: Instant visual feedback alerts upon saving.

---

### Screen 12: Real-time Notifications Drawer
* **Component**: [`ScreenNotificationsDrawer.jsx`](file:///c:/Job-Portal/frontend/src/components/ScreenNotificationsDrawer.jsx)
* **Access**: Triggered by clicking the bell icon in the top header bar.
* **Visual Elements & Features**:
  - Slide-in side drawer with unread count indicator.
  - List of real-time notifications:
    - Application submitted confirmations.
    - Recruiter status changes (`Under Review`, `Shortlisted`, `Accepted`).
    - New applicant alerts for recruiters.
  - "Mark all as read" 1-click action.
  - Relative time formatting.

---

## 🧩 Global Components & Modals

### 1-Click Fast Apply Modal
* **Component**: [`OneClickApplyModal.jsx`](file:///c:/Job-Portal/frontend/src/components/OneClickApplyModal.jsx)
* Eliminates tedious repetitive application forms.
* Displays applicant's verified profile snapshot, headline, and stored resume name.
* Optional cover note textarea.
* Validation check: If candidate has no stored resume, directs them to upload one in settings first.
* Instant submission to Supabase `applications` table.

### Unified Top Navigation Header
* **Component**: Mounted in [`App.jsx`](file:///c:/Job-Portal/frontend/src/App.jsx)
* **Logo**: NaukriPro icon and stylized wordmark.
* **Search Bar**: Quick global job and skill search.
* **Portal Switcher Button**: Instant 1-click switch between **Recruiter View** and **Seeker View** with toast confirmation.
* **Notification Bell**: Live unread indicator dot with drawer trigger.
* **Avatar**: Initial avatar linking directly to Profile & Settings.

### Role-Adaptive Left Workspace Sidebar
* **Component**: Mounted in [`App.jsx`](file:///c:/Job-Portal/frontend/src/App.jsx)
* Adapts dynamically based on active role:
  - **Seeker Workspace**: Home, My Profile, Explore Jobs, Applications, Recommended Jobs, Saved Jobs, Career Resources.
  - **Recruiter Workspace**: Home, Candidates, Jobs, Analytics, Company Profile, Post a Job, Settings.
* Sign Out action at the bottom that cleans authentication sessions.

---

## 🔒 Strict Data & Security Policies

1. **Mandatory Recruiter Logo & Website**:
   Recruiters are strictly prevented from saving their profile or completing onboarding wizard steps without providing valid `company_logo` and `company_website` values.
2. **Zero Dummy Data Policy**:
   All dummy records (e.g. *Alex Rivera*, *Sarah Vance*, *TechNova*) have been completely stripped. If the database has 0 jobs or 0 applicants, components render elegant empty states explaining how to add the first record.
3. **Automatic LocalStorage Sanitization**:
   Legacy mock keys (`demo_user`, `demo_profile`) are cleared on application boot.
4. **Cloud Supabase Connectivity**:
   All real-time operations connect directly to Supabase (`profiles`, `jobs`, `applications`, `notifications`) with fallback token headers for development flexibility.

---

## 🗺️ User Journey Workflows

### 1. Job Seeker Experience
```
Welcome Screen ➔ Sign Up (Email/Google) ➔ Select Domains ➔ Candidate Dashboard
       │                                                              │
       └────────────────── Explore Jobs ◄─────────────────────────────┘
                               │
                      Select Job Detail
                               │
                      1-Click Fast Apply
                               │
               Application Pipeline Tracker (Live Status)
```

### 2. Recruiter Experience
```
Welcome Screen ➔ Sign Up ➔ Mandatory Verification (Logo + Website)
       │
Recruiter Analytics Dashboard
       │
Post a Job (Studio) ➔ Candidates Apply ➔ Candidate Pipeline Table
                                                    │
                                           Resume Inspector (Slide-over)
                                                    │
                                         Decision: Shortlist / Reject
                                                    │
                                    Candidate Receives Notification
```

---

## 🛠️ Technology Stack Reference

| Layer | Technologies Used |
| :--- | :--- |
| **Frontend Framework** | React.js 18 (Vite SPA) |
| **Styling & Design System** | Tailwind CSS v4, Custom Design Tokens, CSS Variables |
| **Icons & Visuals** | Lucide React (`lucide-react`) |
| **Data Visualizations** | Recharts (`recharts` — Bar, Area, Donut, Radial) |
| **Backend API** | Node.js, Express.js REST API (Port 5000) |
| **Database & Auth** | Supabase (PostgreSQL, Supabase Auth, Google OAuth) |
| **File Storage** | Supabase Storage (`resumes` bucket) |

---

*Document generated on October 7, 2026 for NaukriPro Platform.*
