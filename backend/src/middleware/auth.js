import { supabase, isSupabaseConfigured } from '../config/supabase.js';

export const requireAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Missing or malformed Authorization header.',
      });
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Invalid Authorization header token.',
      });
    }

    // Verify token with Supabase Auth
    if (isSupabaseConfigured()) {
      const { data: { user }, error } = await supabase.auth.getUser(token);
      if (error || !user) {
        return res.status(401).json({
          success: false,
          message: 'Session expired or invalid token. Please log in again.',
          error: error?.message,
        });
      }

      // Authoritative profile lookup from PostgreSQL respecting active client role
      const activeRoleHeader = req.headers['x-active-role'];
      let profile = null;
      let detectedRole = activeRoleHeader || user.user_metadata?.role || 'candidate';

      if (detectedRole === 'candidate' || detectedRole === 'seeker') {
        const { data: seek } = await supabase.from('seeker_profiles').select('*').eq('id', user.id).maybeSingle();
        if (seek) {
          profile = { ...seek, role: 'candidate' };
          detectedRole = 'candidate';
        } else {
          const { data: rec } = await supabase.from('recruiter_profiles').select('*').eq('id', user.id).maybeSingle();
          if (rec) {
            profile = { ...rec, role: 'recruiter' };
            detectedRole = 'recruiter';
          } else {
            const { data: prof } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle();
            profile = prof;
            detectedRole = prof?.role || 'candidate';
          }
        }
      } else {
        const { data: rec } = await supabase.from('recruiter_profiles').select('*').eq('id', user.id).maybeSingle();
        if (rec) {
          profile = { ...rec, role: 'recruiter' };
          detectedRole = 'recruiter';
        } else {
          const { data: seek } = await supabase.from('seeker_profiles').select('*').eq('id', user.id).maybeSingle();
          if (seek) {
            profile = { ...seek, role: 'candidate' };
            detectedRole = 'candidate';
          } else {
            const { data: prof } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle();
            profile = prof;
            detectedRole = prof?.role || 'recruiter';
          }
        }
      }

      const normalizedRole = detectedRole === 'seeker' ? 'candidate' : detectedRole;

      req.user = {
        id: user.id,
        email: user.email,
        ...profile,
        ...user.user_metadata,
        role: normalizedRole,
        onboarding_complete: Boolean(profile?.onboarding_complete),
      };
    } else {
      return res.status(500).json({
        success: false,
        message: 'Supabase server configuration missing.',
      });
    }

    next();
  } catch (error) {
    console.error('Auth Middleware Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal authentication validation failure.',
      error: error.message,
    });
  }
};

export const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      if (isSupabaseConfigured() && token) {
        const { data: { user } } = await supabase.auth.getUser(token);
        if (user) {
          const activeRoleHeader = req.headers['x-active-role'];
          let profile = null;
          let detectedRole = activeRoleHeader || user.user_metadata?.role || 'candidate';

          if (detectedRole === 'candidate' || detectedRole === 'seeker') {
            const { data: seek } = await supabase.from('seeker_profiles').select('*').eq('id', user.id).maybeSingle();
            if (seek) {
              profile = { ...seek, role: 'candidate' };
              detectedRole = 'candidate';
            } else {
              const { data: rec } = await supabase.from('recruiter_profiles').select('*').eq('id', user.id).maybeSingle();
              if (rec) {
                profile = { ...rec, role: 'recruiter' };
                detectedRole = 'recruiter';
              } else {
                const { data: prof } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle();
                profile = prof;
                detectedRole = prof?.role || 'candidate';
              }
            }
          } else {
            const { data: rec } = await supabase.from('recruiter_profiles').select('*').eq('id', user.id).maybeSingle();
            if (rec) {
              profile = { ...rec, role: 'recruiter' };
              detectedRole = 'recruiter';
            } else {
              const { data: seek } = await supabase.from('seeker_profiles').select('*').eq('id', user.id).maybeSingle();
              if (seek) {
                profile = { ...seek, role: 'candidate' };
                detectedRole = 'candidate';
              } else {
                const { data: prof } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle();
                profile = prof;
                detectedRole = prof?.role || 'recruiter';
              }
            }
          }

          const normalizedRole = detectedRole === 'seeker' ? 'candidate' : detectedRole;

          req.user = {
            id: user.id,
            email: user.email,
            ...profile,
            ...user.user_metadata,
            role: normalizedRole,
            onboarding_complete: Boolean(profile?.onboarding_complete),
          };
        }
      }
    }
  } catch (err) {
    // Ignore error on optional auth
  }
  next();
};

export const requireRole = (allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Unauthenticated.' });
    }

    const activeRoleHeader = req.headers['x-active-role'];
    const effectiveRole = (activeRoleHeader || req.user.role) === 'seeker' ? 'candidate' : (activeRoleHeader || req.user.role);
    const userRole = req.user.role === 'seeker' ? 'candidate' : req.user.role;
    const rolesArray = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];
    const normalizedAllowed = rolesArray.map((r) => (r === 'seeker' ? 'candidate' : r));

    if (!normalizedAllowed.includes(userRole) && !normalizedAllowed.includes(effectiveRole)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden: Access restricted to ${normalizedAllowed.join(' or ')} role. Your account role is ${effectiveRole}.`,
      });
    }

    next();
  };
};
