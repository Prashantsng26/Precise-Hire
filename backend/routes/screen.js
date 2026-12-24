import express from 'express';
import { getCandidatesByJob, saveJob, updateCandidate } from '../services/dynamoService.js';
import { fetchResume } from '../services/resumeFetcher.js';
import { extractText } from '../services/textExtractor.js';
import { categorizeCandidates, scoreCandidates } from '../services/nvidiaService.js';
import { tryAcquire, release } from '../utils/screenLock.js';
import { verifyJobOwnership } from '../middleware/ownership.js';
import { buildCandidateScreenUpdate } from '../utils/screenResult.js';

const router = express.Router();

router.post('/', async (req, res) => {
  const { jobId, jobDetails, weightage } = req.body;

  // Input validation
  if (!jobId || typeof jobId !== 'string' || !jobId.trim()) {
    return res.status(400).json({ 
      success: false, 
      error: 'Missing or invalid jobId. A valid string jobId is required.' 
    });
  }

  let ownedJob;
  try {
    ownedJob = await verifyJobOwnership(jobId, req.user?.id);
  } catch (error) {
    console.error('[SCREEN] Could not verify job access:', error.message);
    return res.status(503).json({ success: false, error: 'Unable to verify job access right now' });
  }
  if (!ownedJob) {
    return res.status(404).json({
      success: false,
      error: 'Job not found'
    });
  }

  // Prevent concurrent screening runs for the same job
  if (!tryAcquire(jobId)) {
    return res.status(409).json({
      success: false,
      error: 'Screening is already in progress for this job'
    });
  }

  try {
    if (!jobDetails || typeof jobDetails !== 'object') {
      return res.status(400).json({ 
        success: false, 
        error: 'Missing or invalid jobDetails. An object with job details is required.' 
      });
    }

    let candidates = await getCandidatesByJob(jobId);

    // If no candidates found for this jobId, return 400 error
    if (!candidates || candidates.length === 0) {
      return res.status(400).json({
        success: false,
        error: `No candidates found for jobId: ${jobId}. Ensure candidates are uploaded before screening.`
      });
    }

    console.log(`[SCREEN] Starting screening for ${candidates.length} candidates...`);

    // 1. Fetch & Extract Text if missing (Parallel)
    console.log('[SCREEN] Stage 1: Fetching & Extracting resumes...');
    await Promise.all(candidates.map(async (candidate) => {
      if (!candidate.resumeText && candidate.resumeLink) {
        try {
          const fetchRes = await fetchResume(candidate.resumeLink);
          if (fetchRes.success) {
            const extractRes = await extractText(fetchRes.buffer, fetchRes.mimeType);
            if (extractRes.success && extractRes.text?.trim()) {
              candidate.resumeText = extractRes.text;
              await updateCandidate(candidate.candidateId, jobId, { resumeText: extractRes.text });
            } else {
              console.warn(`[SCREEN] Resume extraction failed for ${candidate.name} (${candidate.candidateId}): ${extractRes.error || `empty text; type=${fetchRes.mimeType}`}`);
            }
          } else {
            console.warn(`[SCREEN] Resume download failed for ${candidate.name} (${candidate.candidateId}): ${fetchRes.error}`);
          }
        } catch (e) {
          console.error(`[SCREEN] Fetch/Extract failed for candidateId ${candidate.candidateId}:`, e.message);
        }
      }
    }));

    // 2. Score & Categorize all candidates against the JD (Parallelized in nvidiaService)
    console.log('[SCREEN] Stage 2: Scoring and Categorizing candidates...');
    const scoredList = await scoreCandidates(candidates, jobDetails, weightage);

    // 4. Save results to Dynamo (Parallel)
    console.log('[SCREEN] Stage 3: Saving results to database...');
    await Promise.all(scoredList.map(async (c) => {
      await updateCandidate(c.candidateId, jobId, buildCandidateScreenUpdate(c));
    }));

    // 6. Save Job Details (preserve ownerId and createdAt)
    console.log('[SCREEN] Stage 4: Saving job details...');
    await saveJob({
      ...ownedJob,
      ...jobDetails,
      jobId,
      ownerId: ownedJob.ownerId,
      createdAt: ownedJob.createdAt,
      weightage,
      status: 'active',
      totalCandidates: scoredList.length
    });

    // Summary calculation
    let skippedNoResume = 0;
    let scoringFailed = 0;
    let scored = 0;

    for (const c of scoredList) {
      if (c.scoringStatus === 'skipped_no_resume' || c.justification === "Resume could not be accessed or contains no readable text (link may be private).") {
        skippedNoResume++;
      } else if (c.scoringStatus === 'failed' || (c.justification && c.justification.startsWith('AI Error:'))) {
        scoringFailed++;
      } else {
        scored++;
      }
    }
    const total = candidates.length;

    console.log(`[SCREEN] Summary: total=${total} scored=${scored} skipped_no_resume=${skippedNoResume} scoring_failed=${scoringFailed}`);

    console.log('[SCREEN] All steps completed successfully. Sending response.');
    res.json({
      success: true,
      totalCandidates: candidates.length,
      roleMatchCount: scoredList.length,
      candidates: scoredList,
      summary: { total, scored, skippedNoResume, scoringFailed }
    });
  } catch (error) {
    console.error('[SCREEN] CRITICAL ERROR:', error.message);
    res.status(500).json({ success: false, error: error.message });
  } finally {
    release(jobId);
  }
});

router.get('/:jobId', async (req, res) => {
  try {
    const ownedJob = await verifyJobOwnership(req.params.jobId, req.user?.id);
    if (!ownedJob) {
      return res.status(404).json({ success: false, error: 'Job not found' });
    }
    const candidates = await getCandidatesByJob(ownedJob.jobId);
    candidates.sort((a, b) => (b.weighted_score || 0) - (a.weighted_score || 0));
    res.json({ success: true, candidates });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
