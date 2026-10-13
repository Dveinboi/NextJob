-- ==============================================================================
-- NAUKRIPRO PRODUCTION-GRADE SUPABASE DATABASE SCHEMA & MIGRATIONS
-- Dual-Portal Isolation: Candidate & Recruiter
-- Row Level Security (RLS), Storage Policies, Triggers & Audit History
-- ==============================================================================

-- 1. Enable Required Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ==============================================================================
-- 2. SAFELY EXTEND PROFILES TABLE (PRESERVES EXISTING USER DATA)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    avatar_url TEXT,
    role TEXT NOT NULL DEFAULT 'candidate',
    phone TEXT,
    location TEXT,
    city TEXT,
    state TEXT,
    country TEXT,
    onboarding_complete BOOLEAN NOT NULL DEFAULT FALSE,
    headline TEXT,
    bio TEXT,
    experience_years NUMERIC DEFAULT 0,
    experience_level TEXT DEFAULT 'Fresher',
    desired_role TEXT,
    expected_salary NUMERIC DEFAULT 0,
    notice_period TEXT DEFAULT 'Immediate',
    preferred_job_type TEXT DEFAULT 'Full-time',
    preferred_work_mode TEXT DEFAULT 'Remote',
    preferred_locations TEXT[] DEFAULT '{}',
    domain_interests TEXT[] DEFAULT '{}',
    skills TEXT[] DEFAULT '{}',
    education JSONB DEFAULT '[]'::jsonb,
    work_experience JSONB DEFAULT '[]'::jsonb,
    resume_storage_path TEXT,
    resume_file_name TEXT,
    resume_file_size INT,
    resume_mime_type TEXT,
    resume_uploaded_at TIMESTAMPTZ,
    profile_completed_percentage INT DEFAULT 20,
    designation TEXT,
    company_name TEXT,
    company_logo TEXT,
    company_website TEXT,
    industry TEXT DEFAULT 'Technology',
    company_size TEXT DEFAULT '1-50 employees',
    company_description TEXT,
    verification_status TEXT DEFAULT 'pending',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Ensure all new columns exist if table was already created in past
ALTER TABLE public.profiles 
    ADD COLUMN IF NOT EXISTS city TEXT,
    ADD COLUMN IF NOT EXISTS state TEXT,
    ADD COLUMN IF NOT EXISTS country TEXT,
    ADD COLUMN IF NOT EXISTS onboarding_complete BOOLEAN DEFAULT FALSE,
    ADD COLUMN IF NOT EXISTS desired_role TEXT,
    ADD COLUMN IF NOT EXISTS notice_period TEXT DEFAULT 'Immediate',
    ADD COLUMN IF NOT EXISTS preferred_job_type TEXT DEFAULT 'Full-time',
    ADD COLUMN IF NOT EXISTS preferred_work_mode TEXT DEFAULT 'Remote',
    ADD COLUMN IF NOT EXISTS preferred_locations TEXT[] DEFAULT '{}',
    ADD COLUMN IF NOT EXISTS domain_interests TEXT[] DEFAULT '{}',
    ADD COLUMN IF NOT EXISTS work_experience JSONB DEFAULT '[]'::jsonb,
    ADD COLUMN IF NOT EXISTS resume_storage_path TEXT,
    ADD COLUMN IF NOT EXISTS resume_file_name TEXT,
    ADD COLUMN IF NOT EXISTS resume_file_size INT,
    ADD COLUMN IF NOT EXISTS resume_mime_type TEXT,
    ADD COLUMN IF NOT EXISTS resume_uploaded_at TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS verification_status TEXT DEFAULT 'pending';

-- Ensure role check constraint allows 'candidate', 'recruiter', and 'seeker'
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_role_check;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_role_check CHECK (role IN ('candidate', 'recruiter', 'seeker'));

-- Migrate any legacy 'seeker' roles to 'candidate'
UPDATE public.profiles SET role = 'candidate' WHERE role = 'seeker';

-- ==============================================================================
-- 3. RECREATE DEPENDENT TABLES CLEANLY (RESOLVES COLUMN NAME MISMATCHES)
-- ==============================================================================
DROP TABLE IF EXISTS public.application_status_history CASCADE;
DROP TABLE IF EXISTS public.applications CASCADE;
DROP TABLE IF EXISTS public.saved_jobs CASCADE;
DROP TABLE IF EXISTS public.bookmarks CASCADE;
DROP TABLE IF EXISTS public.notifications CASCADE;
DROP TABLE IF EXISTS public.jobs CASCADE;

-- ==============================================================================
-- 4. JOBS TABLE (RECRUITER POSTINGS)
-- ==============================================================================
CREATE TABLE public.jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    recruiter_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    company TEXT NOT NULL,
    company_logo TEXT NOT NULL,
    company_website TEXT,
    category TEXT NOT NULL DEFAULT 'Software Engineering',
    job_type TEXT NOT NULL DEFAULT 'Full-time',
    work_mode TEXT NOT NULL DEFAULT 'Remote',
    location TEXT NOT NULL,
    experience_level TEXT NOT NULL DEFAULT '0-2 Years',
    min_experience INT DEFAULT 0,
    max_experience INT DEFAULT 2,
    salary_min NUMERIC NOT NULL DEFAULT 0,
    salary_max NUMERIC NOT NULL DEFAULT 0,
    currency TEXT DEFAULT 'INR',
    description TEXT NOT NULL,
    responsibilities TEXT,
    requirements TEXT,
    required_skills TEXT[] DEFAULT '{}',
    vacancies INT NOT NULL DEFAULT 1,
    status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published', 'closed')),
    expires_at TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '45 days'),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- 5. APPLICATIONS TABLE (WITH CANDIDATE_ID & 1 APPLY PER JOB CONSTRAINT)
-- ==============================================================================
CREATE TABLE public.applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    job_id UUID NOT NULL REFERENCES public.jobs(id) ON DELETE CASCADE,
    candidate_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    cover_note TEXT,
    resume_snapshot_path TEXT,
    resume_snapshot_name TEXT,
    match_score INT DEFAULT 0,
    matched_skills TEXT[] DEFAULT '{}',
    missing_skills TEXT[] DEFAULT '{}',
    status TEXT NOT NULL DEFAULT 'applied' CHECK (status IN ('applied', 'under_review', 'shortlisted', 'accepted', 'rejected', 'hired')),
    recruiter_notes TEXT,
    applied_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT unique_job_candidate UNIQUE (job_id, candidate_id)
);

-- ==============================================================================
-- 6. APPLICATION STATUS HISTORY (AUDIT TRAIL & VISUAL TIMELINE)
-- ==============================================================================
CREATE TABLE public.application_status_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    application_id UUID NOT NULL REFERENCES public.applications(id) ON DELETE CASCADE,
    old_status TEXT,
    new_status TEXT NOT NULL,
    changed_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    feedback TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- 7. SAVED JOBS TABLE (BOOKMARKS)
-- ==============================================================================
CREATE TABLE public.saved_jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    candidate_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    job_id UUID NOT NULL REFERENCES public.jobs(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT unique_saved_job UNIQUE (candidate_id, job_id)
);

-- ==============================================================================
-- 8. NOTIFICATIONS TABLE
-- ==============================================================================
CREATE TABLE public.notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT NOT NULL DEFAULT 'application_status',
    application_id UUID REFERENCES public.applications(id) ON DELETE CASCADE,
    job_id UUID REFERENCES public.jobs(id) ON DELETE CASCADE,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- 9. PERFORMANCE INDEXES
-- ==============================================================================
CREATE INDEX idx_profiles_role ON public.profiles(role);
CREATE INDEX idx_jobs_recruiter ON public.jobs(recruiter_id);
CREATE INDEX idx_jobs_status ON public.jobs(status);
CREATE INDEX idx_jobs_created ON public.jobs(created_at DESC);
CREATE INDEX idx_applications_job ON public.applications(job_id);
CREATE INDEX idx_applications_candidate ON public.applications(candidate_id);
CREATE INDEX idx_applications_status ON public.applications(status);
CREATE INDEX idx_notifications_user ON public.notifications(user_id, is_read);
CREATE INDEX idx_saved_jobs_candidate ON public.saved_jobs(candidate_id);

-- ==============================================================================
-- 10. ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.application_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Drop old policies to prevent conflicts
DROP POLICY IF EXISTS "Public profiles are readable" ON public.profiles;
DROP POLICY IF EXISTS "Users update own profile" ON public.profiles;
DROP POLICY IF EXISTS "Published jobs are readable" ON public.jobs;
DROP POLICY IF EXISTS "Recruiters can create jobs" ON public.jobs;
DROP POLICY IF EXISTS "Recruiters can update own jobs" ON public.jobs;
DROP POLICY IF EXISTS "Recruiters can delete own jobs" ON public.jobs;
DROP POLICY IF EXISTS "Applications viewable by owner or recruiter" ON public.applications;
DROP POLICY IF EXISTS "Candidates can apply" ON public.applications;
DROP POLICY IF EXISTS "Recruiters can update applicant status" ON public.applications;
DROP POLICY IF EXISTS "Candidates manage saved jobs" ON public.saved_jobs;
DROP POLICY IF EXISTS "Users read own notifications" ON public.notifications;
DROP POLICY IF EXISTS "Users update own notifications" ON public.notifications;

-- PROFILES
CREATE POLICY "Public profiles are readable" 
    ON public.profiles FOR SELECT 
    TO authenticated 
    USING (true);

CREATE POLICY "Users update own profile" 
    ON public.profiles FOR UPDATE 
    TO authenticated 
    USING (auth.uid() = id)
    WITH CHECK (auth.uid() = id);

-- JOBS
CREATE POLICY "Published jobs are readable" 
    ON public.jobs FOR SELECT 
    USING (status = 'published' OR (auth.uid() = recruiter_id));

CREATE POLICY "Recruiters can create jobs" 
    ON public.jobs FOR INSERT 
    TO authenticated 
    WITH CHECK (
        auth.uid() = recruiter_id 
        AND EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'recruiter')
    );

CREATE POLICY "Recruiters can update own jobs" 
    ON public.jobs FOR UPDATE 
    TO authenticated 
    USING (auth.uid() = recruiter_id);

CREATE POLICY "Recruiters can delete own jobs" 
    ON public.jobs FOR DELETE 
    TO authenticated 
    USING (auth.uid() = recruiter_id);

-- APPLICATIONS
CREATE POLICY "Applications viewable by owner or recruiter" 
    ON public.applications FOR SELECT 
    TO authenticated 
    USING (
        auth.uid() = candidate_id 
        OR EXISTS (
            SELECT 1 FROM public.jobs 
            WHERE jobs.id = applications.job_id AND jobs.recruiter_id = auth.uid()
        )
    );

CREATE POLICY "Candidates can apply" 
    ON public.applications FOR INSERT 
    TO authenticated 
    WITH CHECK (
        auth.uid() = candidate_id 
        AND EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'candidate')
    );

CREATE POLICY "Recruiters can update applicant status" 
    ON public.applications FOR UPDATE 
    TO authenticated 
    USING (
        EXISTS (
            SELECT 1 FROM public.jobs 
            WHERE jobs.id = applications.job_id AND jobs.recruiter_id = auth.uid()
        )
    );

-- SAVED JOBS
CREATE POLICY "Candidates manage saved jobs" 
    ON public.saved_jobs FOR ALL 
    TO authenticated 
    USING (auth.uid() = candidate_id)
    WITH CHECK (auth.uid() = candidate_id);

-- NOTIFICATIONS
CREATE POLICY "Users read own notifications" 
    ON public.notifications FOR SELECT 
    TO authenticated 
    USING (auth.uid() = user_id);

CREATE POLICY "Users update own notifications" 
    ON public.notifications FOR UPDATE 
    TO authenticated 
    USING (auth.uid() = user_id);

-- ==============================================================================
-- 11. SUPABASE STORAGE BUCKET CONFIGURATION (RESUMES BUCKET - PRIVATE)
-- ==============================================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'resumes', 
    'resumes', 
    FALSE, 
    5242880, -- 5 MB limit
    ARRAY['application/pdf']
)
ON CONFLICT (id) DO UPDATE 
SET public = FALSE, file_size_limit = 5242880, allowed_mime_types = ARRAY['application/pdf'];

DROP POLICY IF EXISTS "Candidates can upload own resume" ON storage.objects;
DROP POLICY IF EXISTS "Candidates can update own resume" ON storage.objects;
DROP POLICY IF EXISTS "Candidates can delete own resume" ON storage.objects;
DROP POLICY IF EXISTS "Candidates can view own resume" ON storage.objects;
DROP POLICY IF EXISTS "Recruiters can view applicant resumes" ON storage.objects;

CREATE POLICY "Candidates can upload own resume"
    ON storage.objects FOR INSERT
    TO authenticated
    WITH CHECK (
        bucket_id = 'resumes' 
        AND (storage.foldername(name))[1] = auth.uid()::text
    );

CREATE POLICY "Candidates can update own resume"
    ON storage.objects FOR UPDATE
    TO authenticated
    USING (bucket_id = 'resumes' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Candidates can delete own resume"
    ON storage.objects FOR DELETE
    TO authenticated
    USING (bucket_id = 'resumes' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Candidates can view own resume"
    ON storage.objects FOR SELECT
    TO authenticated
    USING (bucket_id = 'resumes' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Recruiters can view applicant resumes"
    ON storage.objects FOR SELECT
    TO authenticated
    USING (
        bucket_id = 'resumes'
        AND EXISTS (
            SELECT 1 FROM public.applications a
            JOIN public.jobs j ON a.job_id = j.id
            WHERE j.recruiter_id = auth.uid()
            AND (storage.foldername(storage.objects.name))[1] = a.candidate_id::text
        )
    );

-- ==============================================================================
-- 12. AUTOMATIC PROFILE INITIALIZATION TRIGGER ON USER SIGNUP
-- ==============================================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
    initial_role TEXT := 'candidate';
    user_name TEXT := 'User';
BEGIN
    IF (new.raw_user_meta_data->>'role') = 'recruiter' THEN
        initial_role := 'recruiter';
    ELSE
        initial_role := 'candidate';
    END IF;

    IF new.raw_user_meta_data->>'full_name' IS NOT NULL THEN
        user_name := new.raw_user_meta_data->>'full_name';
    ELSIF new.raw_user_meta_data->>'name' IS NOT NULL THEN
        user_name := new.raw_user_meta_data->>'name';
    ELSIF new.email IS NOT NULL THEN
        user_name := split_part(new.email, '@', 1);
    END IF;

    INSERT INTO public.profiles (
        id,
        email,
        name,
        avatar_url,
        role,
        onboarding_complete
    )
    VALUES (
        new.id,
        COALESCE(new.email, 'user@domain.com'),
        user_name,
        new.raw_user_meta_data->>'avatar_url',
        initial_role,
        FALSE
    )
    ON CONFLICT (id) DO NOTHING;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
