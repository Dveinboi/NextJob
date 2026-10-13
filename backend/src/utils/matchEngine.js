/**
 * Smart Match Engine
 * Compares Candidate Profile (skills, domain interests, experience) with Job Posting requirements.
 */
export const calculateJobMatch = (job, candidateProfile) => {
  if (!candidateProfile || !job) {
    return {
      overall: 0,
      matchScore: 0,
      skillsMatch: 0,
      domainMatch: 0,
      experienceMatch: 0,
      locationMatch: 100,
      jobTypeMatch: 100,
      matchedSkills: [],
      missingSkills: job?.required_skills || [],
      fitRating: 'Not Computed',
      badgeColor: 'gray',
    };
  }

  const candidateSkills = (candidateProfile.skills || []).map((s) => s.toLowerCase().trim());
  const requiredSkills = (job.required_skills || []).map((s) => s.toLowerCase().trim());

  // 1. Skill Overlap (50% weight)
  let matchedSkills = [];
  let missingSkills = [];

  if (requiredSkills.length > 0) {
    requiredSkills.forEach((skill) => {
      const isMatch = candidateSkills.some(
        (userSkill) => userSkill.includes(skill) || skill.includes(userSkill)
      );
      if (isMatch) {
        matchedSkills.push(skill);
      } else {
        missingSkills.push(skill);
      }
    });
  }

  const skillScore = requiredSkills.length > 0
    ? (matchedSkills.length / requiredSkills.length) * 100
    : 80;

  // 2. Experience Match (20% weight)
  const candidateExp = Number(candidateProfile.experience_years) || 0;
  let expScore = 70;
  const expLevel = (job.experience_level || '').toLowerCase();

  if (expLevel.includes('entry') || expLevel.includes('fresher') || expLevel.includes('0-1') || expLevel.includes('0-2')) {
    expScore = candidateExp >= 0 ? 100 : 80;
  } else if (expLevel.includes('mid') || expLevel.includes('2-4') || expLevel.includes('1-3')) {
    expScore = candidateExp >= 2 ? 100 : (candidateExp >= 1 ? 75 : 50);
  } else if (expLevel.includes('senior') || expLevel.includes('5+')) {
    expScore = candidateExp >= 5 ? 100 : (candidateExp >= 3 ? 70 : 40);
  }

  // 3. Domain / Category Match (15% weight)
  const targetRoles = [
    ...(candidateProfile.target_roles || []),
    ...(candidateProfile.domain_interests || []),
  ].map((r) => r.toLowerCase().trim());

  const jobTitle = (job.title || '').toLowerCase();
  const jobCategory = (job.category || '').toLowerCase();

  let domainScore = 60; // baseline
  if (targetRoles.length > 0) {
    const hasRoleMatch = targetRoles.some(
      (role) => jobTitle.includes(role) || jobCategory.includes(role) || role.includes(jobCategory)
    );
    domainScore = hasRoleMatch ? 100 : 40;
  }

  // 4. Location Match (10% weight)
  const candidateLoc = (candidateProfile.location || '').toLowerCase();
  const jobLoc = (job.location || '').toLowerCase();
  let locationScore = 80;
  if (jobLoc.includes('remote') || candidateLoc.includes('remote') || (candidateLoc && jobLoc.includes(candidateLoc))) {
    locationScore = 100;
  }

  // 5. Job Type Match (5% weight)
  let jobTypeScore = 100;
  if (candidateProfile.preferred_job_type && job.job_type) {
    jobTypeScore = candidateProfile.preferred_job_type.toLowerCase() === job.job_type.toLowerCase() ? 100 : 70;
  }

  // Weighted Total (0 - 100)
  const finalScore = Math.round(
    (skillScore * 0.50) +
    (expScore * 0.20) +
    (domainScore * 0.15) +
    (locationScore * 0.10) +
    (jobTypeScore * 0.05)
  );

  let fitRating = 'Moderate Match';
  let badgeColor = 'amber';

  if (finalScore >= 80) {
    fitRating = 'Strong Match';
    badgeColor = 'emerald';
  } else if (finalScore >= 60) {
    fitRating = 'Good Match';
    badgeColor = 'indigo';
  } else if (finalScore < 45) {
    fitRating = 'Low Match';
    badgeColor = 'rose';
  }

  return {
    overall: finalScore,
    matchScore: finalScore,
    skillsMatch: Math.round(skillScore),
    experienceMatch: Math.round(expScore),
    domainMatch: Math.round(domainScore),
    locationMatch: Math.round(locationScore),
    jobTypeMatch: Math.round(jobTypeScore),
    matchedSkills,
    missingSkills,
    fitRating,
    badgeColor,
  };
};
