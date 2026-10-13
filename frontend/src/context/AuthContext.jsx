import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase, isLiveSupabase } from '../supabaseClient';

const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState(() => {
    return localStorage.getItem('active_role') === 'recruiter' ? 'recruiter' : 'candidate';
  });

  // Normalize legacy 'seeker' to 'candidate'
  const normalizeRole = (r) => {
    if (!r) return 'candidate';
    const low = String(r).toLowerCase().trim();
    if (low === 'recruiter') return 'recruiter';
    return 'candidate';
  };

  // Fetch or sync user profile authoritatively from database (split tables)
  const fetchProfile = async (userId, userEmail, preferredRole = null) => {
    try {
      if (isLiveSupabase()) {
        const requested = preferredRole || localStorage.getItem('active_role');
        const effectiveRole = requested ? normalizeRole(requested) : 'candidate';
        const isRecruiter = effectiveRole === 'recruiter';
        const primaryTable = isRecruiter ? 'recruiter_profiles' : 'seeker_profiles';
        const altTable = isRecruiter ? 'seeker_profiles' : 'recruiter_profiles';

        // 1. Try to fetch from primary role table
        let { data, error } = await supabase
          .from(primaryTable)
          .select('*')
          .eq('id', userId)
          .maybeSingle();

        // 2. If not found in primary table, check legacy profiles
        if (!data) {
          const { data: legacy } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', userId)
            .maybeSingle();
          if (legacy) {
            data = legacy;
          }
        }

        // 3. Fallback: check alt table if still not found
        if (!data) {
          const { data: altData } = await supabase
            .from(altTable)
            .select('*')
            .eq('id', userId)
            .maybeSingle();
          if (altData) {
            data = altData;
          }
        }

        if (data) {
          let signedResumeUrl = data.resume_url;
          const resumePath = data.resume_storage_path || `${userId}/resume.pdf`;
          if (!signedResumeUrl && !isRecruiter) {
            try {
              const { data: signed } = await supabase.storage
                .from('resumes')
                .createSignedUrl(resumePath, 900);
              if (signed?.signedUrl) signedResumeUrl = signed.signedUrl;
            } catch (e) {}
          }

          const finalProfile = { ...data, resume_url: signedResumeUrl, role: effectiveRole };
          setProfile(finalProfile);
          setRole(effectiveRole);
          localStorage.setItem('active_role', effectiveRole);
          return finalProfile;
        } else {
          // If no profile exists yet, create default starter row
          const fallbackName = userEmail?.split('@')[0] || (isRecruiter ? 'Recruiter' : 'Candidate');
          const starter = isRecruiter
            ? {
                id: userId,
                email: userEmail,
                name: fallbackName,
                onboarding_complete: false,
                profile_completed_percentage: 20
              }
            : {
                id: userId,
                email: userEmail,
                name: fallbackName,
                onboarding_complete: false,
                profile_completed_percentage: 20,
                skills: ['React', 'JavaScript', 'HTML', 'CSS', 'Node.js']
              };

          await supabase.from(primaryTable).insert(starter);
          await supabase.from('profiles').upsert({
            id: userId,
            email: userEmail,
            role: isRecruiter ? 'recruiter' : 'seeker',
            ...starter
          });

          const createdProfile = { ...starter, role: effectiveRole };
          setProfile(createdProfile);
          setRole(effectiveRole);
          localStorage.setItem('active_role', effectiveRole);
          return createdProfile;
        }
      } else {
        setProfile(null);
      }
    } catch (err) {
      console.error('Error fetching authoritative profile:', err);
    }
  };

  useEffect(() => {
    localStorage.removeItem('demo_user');
    localStorage.removeItem('demo_profile');

    if (isLiveSupabase()) {
      supabase.auth.getSession().then(async ({ data: { session } }) => {
        if (session?.user) {
          const storedRole = localStorage.getItem('active_role') || session.user.user_metadata?.role;
          const userProf = await fetchProfile(session.user.id, session.user.email, storedRole);
          setUser(session.user);
          if (userProf) setProfile(userProf);
        } else {
          setUser(null);
          setProfile(null);
        }
        setLoading(false);
      });

      const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
        if (session?.user) {
          const storedRole = localStorage.getItem('active_role') || session.user.user_metadata?.role;
          const userProf = await fetchProfile(session.user.id, session.user.email, storedRole);
          setUser(session.user);
          if (userProf) setProfile(userProf);
        } else {
          setUser(null);
          setProfile(null);
        }
        setLoading(false);
      });

      return () => subscription.unsubscribe();
    } else {
      setUser(null);
      setProfile(null);
      setLoading(false);
    }
  }, []);

  // Google OAuth Login
  const signInWithGoogle = async (preferredRole = 'candidate') => {
    const assignedRole = normalizeRole(preferredRole);
    localStorage.setItem('active_role', assignedRole);
    setRole(assignedRole);
    if (isLiveSupabase()) {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/`,
        },
      });
      if (error) throw error;
    } else {
      const mockGoogleUser = {
        id: 'google-user-' + Date.now(),
        email: 'alex.developer@gmail.com',
        user_metadata: {
          full_name: 'Alex Rivera',
          role: assignedRole,
        },
      };
      setUser(mockGoogleUser);
      fetchProfile(mockGoogleUser.id, mockGoogleUser.email, assignedRole);
    }
  };

  // Email / Password Login (Syncs role chosen by user upon login)
  const signInWithEmail = async (email, password, preferredRole = 'candidate') => {
    const assignedRole = normalizeRole(preferredRole);
    const dbRole = assignedRole === 'recruiter' ? 'recruiter' : 'seeker';
    localStorage.setItem('active_role', assignedRole);
    setRole(assignedRole);

    if (isLiveSupabase()) {
      let authResponse;
      try {
        authResponse = await supabase.auth.signInWithPassword({ email, password });
      } catch (err) {
        authResponse = { error: err };
      }

      if (authResponse?.error) {
        // If Supabase blocked login due to "Email not confirmed", auto-confirm via backend admin API and retry!
        if (authResponse.error.message?.toLowerCase().includes('email not confirmed')) {
          try {
            const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
            await fetch(`${API_BASE}/auth/confirm-email`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ email }),
            });
            // Retry sign in after auto-confirm
            authResponse = await supabase.auth.signInWithPassword({ email, password });
          } catch (confirmErr) {
            console.warn('Auto-confirm attempt error:', confirmErr);
          }
        }
      }

      if (authResponse.error) throw authResponse.error;
      const data = authResponse.data;

      if (data?.user) {
        // Update user profile role in database to match what they logged in as
        await supabase.from('profiles').update({ role: dbRole }).eq('id', data.user.id);
        const freshProfile = await fetchProfile(data.user.id, data.user.email, assignedRole);
        setUser(data.user);
        if (freshProfile) setProfile(freshProfile);
        return { user: data.user, profile: freshProfile };
      }
      return data;
    } else {
      const mockEmailUser = {
        id: 'demo-user-' + Date.now(),
        email,
        name: email.split('@')[0],
        role: assignedRole,
      };
      setUser(mockEmailUser);
      fetchProfile(mockEmailUser.id, email, assignedRole);
      return { user: mockEmailUser };
    }
  };

  // Email Sign Up (Persists permanent role upon registration)
  const signUpWithEmail = async (email, password, chosenRole = 'candidate', name) => {
    const permanentRole = normalizeRole(chosenRole);

    if (isLiveSupabase()) {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: name,
            role: permanentRole,
          },
        },
      });
      if (error) throw error;
      if (data?.user) {
        // Auto-confirm newly signed up user so they can immediately sign in without email verification gate
        try {
          const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
          await fetch(`${API_BASE}/auth/confirm-email`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email }),
          });
        } catch (confirmErr) {
          console.warn('Auto-confirm new signup error:', confirmErr);
        }

        const isRecruiter = permanentRole === 'recruiter';
        const primaryTable = isRecruiter ? 'recruiter_profiles' : 'seeker_profiles';
        const fallbackName = name || email.split('@')[0];

        const starter = isRecruiter
          ? {
              id: data.user.id,
              email,
              name: fallbackName,
              onboarding_complete: false,
              profile_completed_percentage: 20
            }
          : {
              id: data.user.id,
              email,
              name: fallbackName,
              onboarding_complete: false,
              profile_completed_percentage: 20,
              skills: ['React', 'JavaScript', 'HTML', 'CSS', 'Node.js']
            };

        await supabase.from(primaryTable).upsert(starter, { onConflict: 'id' });
        await supabase.from('profiles').upsert({
          id: data.user.id,
          email,
          role: isRecruiter ? 'recruiter' : 'seeker',
          ...starter
        });

        await fetchProfile(data.user.id, email, permanentRole);
      }
      return data;
    } else {
      const mockNewUser = {
        id: 'new-user-' + Date.now(),
        email,
        name,
        role: permanentRole,
      };
      setUser(mockNewUser);
      const newProf = {
        id: mockNewUser.id,
        email,
        name,
        role: permanentRole,
        skills: [],
        target_roles: [],
        profile_completed_percentage: 20,
        onboarding_complete: false,
      };
      setProfile(newProf);
      setRole(permanentRole);
      return { user: mockNewUser };
    }
  };

  // Sign Out
  const signOut = async () => {
    if (isLiveSupabase()) {
      await supabase.auth.signOut();
    }
    localStorage.removeItem('active_role');
    setUser(null);
    setProfile(null);
  };

  const switchRole = async (targetRole) => {
    const assignedRole = normalizeRole(targetRole);
    setRole(assignedRole);
    localStorage.setItem('active_role', assignedRole);
    if (user && isLiveSupabase()) {
      await fetchProfile(user.id, user.email, assignedRole);
    } else {
      setProfile((prev) => (prev ? { ...prev, role: assignedRole } : null));
    }
  };

  const refreshProfile = async () => {
    if (user) {
      await fetchProfile(user.id, user.email, role);
    }
  };

  const resendVerificationEmail = async (userEmail) => {
    if (isLiveSupabase()) {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: userEmail,
      });
      if (error) throw error;
      return true;
    }
    return true;
  };

  const onboardingComplete = Boolean(profile?.onboarding_complete);

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        role,
        loading,
        onboardingComplete,
        setProfile,
        signInWithGoogle,
        signInWithEmail,
        signUpWithEmail,
        signOut,
        refreshProfile,
        switchRole,
        resendVerificationEmail,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
