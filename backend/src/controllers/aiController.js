import { supabase } from '../config/supabase.js';
import { extractTextFromBuffer } from '../utils/documentParser.js';
import { calculateJobMatch } from '../utils/matchEngine.js';

const CANDIDATE_GEMINI_MODELS = [
  'gemini-3.5-flash',
  'gemini-flash-latest',
  'gemini-3.8-flash',
  'gemini-2.5-flash-lite'
];

/**
 * Algorithmic heuristic matcher in case AI API is unreachable or hits quota.
 * Guarantees exact score parity with the platform's Matching Engine.
 */
function runAlgorithmicAnalysis(resumeText, job, canonicalScore = null, canonicalSkillsMatch = null) {
  const resumeLower = (resumeText || '').toLowerCase();
  const rawSkills = Array.isArray(job.required_skills)
    ? job.required_skills
    : (job.required_skills || '').split(',').map((s) => s.trim()).filter(Boolean);

  const matched = [];
  const missing = [];
  const highlightedKeywords = [];

  rawSkills.forEach((skill) => {
    const sLower = skill.toLowerCase();
    const regex = new RegExp(`\\b${sLower.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi');
    const matches = resumeLower.match(regex);
    if (matches && matches.length > 0) {
      matched.push(skill);
      highlightedKeywords.push({ keyword: skill, type: 'matched', count: matches.length });
    } else {
      missing.push(skill);
      highlightedKeywords.push({ keyword: skill, type: 'missing', count: 0 });
    }
  });

  const totalSkills = rawSkills.length || 1;
  const skillRatio = matched.length / totalSkills;
  const matchScore = canonicalScore !== null
    ? canonicalScore
    : Math.min(95, Math.max(25, Math.round(skillRatio * 75 + 15)));
  const keywordCoveragePercent = canonicalSkillsMatch !== null
    ? canonicalSkillsMatch
    : Math.round(skillRatio * 100);

  const fitLevel = matchScore >= 80 ? 'Strong Fit' : matchScore >= 60 ? 'Good Match' : matchScore >= 45 ? 'Moderate Match' : 'Low Match';

  // Generate actionable suggestions based on missing skills
  const actionableSuggestions = [];
  if (missing.length > 0) {
    actionableSuggestions.push({
      section: 'Technical Skills & Summary',
      currentBullet: 'Current resume lacks explicit mention of required competencies.',
      improvedBullet: `Incorporate key job proficiencies such as ${missing.slice(0, 3).join(', ')} directly into your summary or skills list with relevant project references.`
    });
  }

  if (matched.length > 0) {
    actionableSuggestions.push({
      section: 'Work Experience / Projects',
      currentBullet: `Used ${matched[0]} to build applications.`,
      improvedBullet: `Leveraged ${matched[0]} to architect scalable modules, accelerating load times by 30% and boosting user engagement.`
    });
  }

  actionableSuggestions.push({
    section: 'Impact & Quantification',
    currentBullet: 'Responsible for day-to-day feature development and bug fixes.',
    improvedBullet: 'Engineered mission-critical features resulting in a 25% reduction in latency and maintaining 99.9% uptime.'
  });

  return {
    matchScore,
    fitLevel,
    summary: `Resume matches ${matched.length} of ${rawSkills.length} required skills for "${job.title}". Strong foundation, but bridging gaps in ${missing.slice(0, 3).join(', ') || 'specialized tools'} will elevate this application.`,
    skillsAnalysis: {
      matched,
      missing,
      transferable: []
    },
    coverage: {
      keywordCoveragePercent,
      experienceFit: `Candidate profile aligns with ${job.experience_level || 'standard industry'} requirements.`,
      quantifiedImpactScore: 65
    },
    highlightedKeywords,
    actionableSuggestions,
    source: 'Heuristic Engine (Rule-based)'
  };
}

/**
 * Call Google Gemini API with fallback models.
 */
async function callGemini(apiKey, prompt) {
  let lastError = null;

  for (const model of CANDIDATE_GEMINI_MODELS) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.2,
            topP: 0.8,
            maxOutputTokens: 2048,
          }
        }),
        signal: AbortSignal.timeout(18000)
      });

      const data = await response.json();
      if (data.candidates && data.candidates[0]?.content?.parts?.[0]?.text) {
        return {
          model,
          rawText: data.candidates[0].content.parts[0].text
        };
      } else if (data.error) {
        lastError = data.error.message || `Error ${data.error.code}`;
        console.warn(`Gemini model ${model} response notice:`, data.error.code, data.error.message);
      }
    } catch (err) {
      lastError = err.message;
      console.warn(`Gemini model ${model} fetch notice:`, err.message);
    }
  }

  throw new Error(lastError || 'All Gemini models unavailable');
}

/**
 * POST /api/ai/analyze-resume-vs-job
 */
export const analyzeResumeVsJob = async (req, res) => {
  try {
    const userId = req.user?.id;
    const {
      job_id,
      job_title: rawJobTitle,
      job_description: rawJobDescription,
      job_skills: rawJobSkills,
      job_experience: rawJobExp,
      use_profile_resume,
      resume_text: rawResumeText
    } = req.body;

    // 1. Resolve Target Job Information
    let targetJob = {
      title: rawJobTitle || 'Target Role',
      description: rawJobDescription || '',
      required_skills: rawJobSkills || [],
      experience_level: rawJobExp || 'Not Specified',
      company: 'Hiring Company'
    };

    if (job_id) {
      const { data: dbJob, error: jobErr } = await supabase
        .from('jobs')
        .select('*')
        .eq('id', job_id)
        .single();

      if (!jobErr && dbJob) {
        targetJob = {
          title: dbJob.title,
          description: dbJob.description || '',
          required_skills: dbJob.required_skills || [],
          experience_level: dbJob.experience_level || '0-2 Years',
          company: dbJob.company || 'Hiring Company',
          location: dbJob.location || ''
        };
      }
    }

    // 2. Resolve Candidate Resume Text
    let resumeText = (rawResumeText || '').trim();
    let resumeSourceLabel = 'Pasted Text';

    // If a file was uploaded in this request
    if (req.file) {
      resumeSourceLabel = req.file.originalname || 'Uploaded Document';
      const extracted = await extractTextFromBuffer(
        req.file.buffer,
        req.file.mimetype,
        req.file.originalname
      );
      if (extracted) {
        resumeText = extracted;
      }
    }
    // Else if user opted to use their saved profile resume
    else if ((use_profile_resume === 'true' || use_profile_resume === true || !resumeText) && userId) {
      try {
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', userId)
          .single();

        if (profile) {
          resumeSourceLabel = profile.resume_file_name || profile.resume_name || 'Profile Resume';

          // Try downloading stored resume from Supabase Storage
          const storagePath = profile.resume_storage_path || `${userId}/resume.pdf`;
          const { data: fileBlob } = await supabase.storage
            .from('resumes')
            .download(storagePath);

          if (fileBlob) {
            const arrayBuf = await fileBlob.arrayBuffer();
            const buffer = Buffer.from(arrayBuf);
            const extracted = await extractTextFromBuffer(buffer, 'application/pdf', 'resume.pdf');
            if (extracted && extracted.length > 40) {
              resumeText = extracted;
            }
          }

          // If PDF storage text extraction was empty or not uploaded yet, synthesize from profile structured data
          if (!resumeText || resumeText.length < 40) {
            resumeText = [
              `Name: ${profile.name || 'Candidate'}`,
              `Role: ${profile.target_roles?.join(', ') || profile.category || ''}`,
              `Experience: ${profile.experience_years || 0} years`,
              `Skills: ${(profile.skills || []).join(', ')}`,
              `Summary: ${profile.bio || profile.summary || ''}`,
              `Education: ${JSON.stringify(profile.education || [])}`,
              `Work History: ${JSON.stringify(profile.experience || [])}`,
            ].filter(Boolean).join('\n');
            resumeSourceLabel = 'Synthesized Profile Data';
          }
        }
      } catch (err) {
        console.warn('Profile resume download notice:', err.message);
      }
    }

    if (!resumeText || resumeText.length < 15) {
      return res.status(400).json({
        success: false,
        message: 'Could not extract resume content. Please upload a PDF/text file or paste your resume text.',
      });
    }

    // 3. Resolve Platform Canonical Match Score for 100% parity with Job Details & Fast Apply
    let canonicalScore = Number(req.body.canonical_match_score || req.body.canonical_score || req.body.match_score) || null;
    let canonicalSkillsMatch = Number(req.body.skills_match) || null;

    if (!canonicalScore && userId && job_id) {
      const { data: existingApp } = await supabase
        .from('applications')
        .select('match_score')
        .eq('candidate_id', userId)
        .eq('job_id', job_id)
        .maybeSingle();

      if (existingApp?.match_score) {
        canonicalScore = Number(existingApp.match_score);
      }
    }

    if (!canonicalScore && userId) {
      const { data: prof } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      if (prof) {
        const computed = calculateJobMatch(targetJob, prof);
        canonicalScore = computed.matchScore;
        canonicalSkillsMatch = computed.skillsMatch;
      }
    }

    // 4. Format Skills List for Analysis
    const jobSkillsList = Array.isArray(targetJob.required_skills)
      ? targetJob.required_skills.join(', ')
      : (targetJob.required_skills || '');

    // 5. Try AI Analysis via Gemini API
    const apiKey = process.env.GEMINI_API_KEY;
    let analysisResult = null;

    if (apiKey) {
      const baselineInstruction = canonicalScore !== null
        ? `IMPORTANT: The verified matching engine score for this candidate is strictly ${canonicalScore}%. You MUST set "matchScore": ${canonicalScore} and "fitLevel": "${canonicalScore >= 80 ? 'Strong Fit' : canonicalScore >= 60 ? 'Good Match' : 'Moderate Match'}".`
        : '';

      const prompt = `You are a high-level ATS (Applicant Tracking System) Auditor and Senior Technical Recruiter.
Evaluate this Candidate Resume against the target Job Description in depth.

=== TARGET JOB ===
Title: ${targetJob.title}
Company: ${targetJob.company}
Experience Required: ${targetJob.experience_level}
Required Skills: ${jobSkillsList}
Job Description:
${targetJob.description.slice(0, 3000)}

=== CANDIDATE RESUME ===
${resumeText.slice(0, 5000)}

=== INSTRUCTIONS ===
${baselineInstruction}
Perform a rigorous ATS gap and coverage analysis. Return ONLY a single raw JSON object (no markdown quotes, no triple backticks, no explanations) conforming exactly to this structure:
{
  "matchScore": ${canonicalScore !== null ? canonicalScore : '<number between 0 and 100>'},
  "fitLevel": "${canonicalScore !== null ? (canonicalScore >= 80 ? 'Strong Fit' : canonicalScore >= 60 ? 'Good Match' : 'Moderate Match') : '<Strong Fit | Good Match | Partial Fit | Low Match>'}",
  "summary": "<2-3 sentence executive assessment of candidate fit and key strength/gap>",
  "skillsAnalysis": {
    "matched": ["<skill 1>", "<skill 2>"],
    "missing": ["<missing skill 1>", "<missing skill 2>"],
    "transferable": ["<transferable or adjacent skill>"]
  },
  "coverage": {
    "keywordCoveragePercent": ${canonicalSkillsMatch !== null ? canonicalSkillsMatch : '<number between 0 and 100>'},
    "experienceFit": "<Detailed sentence on seniority & years alignment>",
    "quantifiedImpactScore": <number between 0 and 100 evaluating how well the resume quantifies results>
  },
  "highlightedKeywords": [
    { "keyword": "<skill or keyword>", "type": "matched", "count": 2 },
    { "keyword": "<skill or keyword>", "type": "missing", "count": 0 }
  ],
  "actionableSuggestions": [
    {
      "section": "<Section Name e.g. Work Experience, Skills, Project, or Summary>",
      "currentBullet": "<Sub-optimal bullet point or observed weakness from resume>",
      "improvedBullet": "<Optimized, quantified ATS-ready rewrite incorporating target keywords and measurable outcome>"
    }
  ],
  "topRecommendedKeywords": ["<keyword 1>", "<keyword 2>", "<keyword 3>", "<keyword 4>"]
}`;

      try {
        const { model, rawText } = await callGemini(apiKey, prompt);

        // Clean out possible markdown code fences ```json ... ```
        const jsonMatch = rawText.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          analysisResult = {
            ...parsed,
            source: `Gemini AI (${model})`
          };
        }
      } catch (geminiErr) {
        console.warn('Gemini analysis failed, triggering heuristic fallback:', geminiErr.message);
      }
    }

    // 6. Guarantee exact score synchronization
    if (analysisResult) {
      if (canonicalScore !== null) {
        analysisResult.matchScore = canonicalScore;
        analysisResult.fitLevel = canonicalScore >= 80 ? 'Strong Fit' : canonicalScore >= 60 ? 'Good Match' : 'Moderate Match';
      }
      if (canonicalSkillsMatch !== null && analysisResult.coverage) {
        analysisResult.coverage.keywordCoveragePercent = canonicalSkillsMatch;
      }
    } else {
      analysisResult = runAlgorithmicAnalysis(resumeText, targetJob, canonicalScore, canonicalSkillsMatch);
    }

    return res.status(200).json({
      success: true,
      data: {
        analysis: analysisResult,
        job: targetJob,
        resumeText: resumeText.slice(0, 4000),
        resumeSource: resumeSourceLabel,
        analyzedAt: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('analyzeResumeVsJob unexpected error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to analyze resume vs job description. ' + (error.message || ''),
    });
  }
};
