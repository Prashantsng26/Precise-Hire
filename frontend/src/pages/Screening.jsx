import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAiProcessingInfo, screenCandidates } from '../services/api';
import { Loader2, X, CheckCircle, Sparkles, AlertCircle, Briefcase, Settings2, ArrowRight, Info } from 'lucide-react';

const ROLES = [
  'UI/UX Designer', 'Frontend Developer', 'Backend Developer', 'Full Stack Developer',
  'Data Scientist', 'Data Analyst', 'DevOps Engineer', 'Product Manager',
  'Android Developer', 'iOS Developer', 'Other'
];

const STATUS_MESSAGES = [
  "Reading resumes...",
  "Extracting candidate skills...",
  "AI analyzing job fit...",
  "Ranking potential matches...",
  "Almost there, finalizing scores..."
];

const Screening = () => {
  const navigate = useNavigate();
  const [jobId, setJobId] = useState('');
  const [loading, setLoading] = useState(false);
  const [screeningComplete, setScreeningComplete] = useState(false);
  const [skillInput, setSkillInput] = useState('');
  const [statusIdx, setStatusIdx] = useState(0);
  const [showSafetyHatch, setShowSafetyHatch] = useState(false);
  const [error, setError] = useState(null);
  const [summary, setSummary] = useState(null);
  const [aiInfo, setAiInfo] = useState(null);
  
  const [form, setForm] = useState({
    title: '',
    description: '',
    roleBucket: 'Frontend Developer',
    skills: [],
    minExperience: 2
  });

  const [weightage, setWeightage] = useState({
    skills: 40,
    experience: 30,
    quality: 30
  });

  useEffect(() => {
    getAiProcessingInfo()
      .then(({ data }) => setAiInfo(data))
      .catch(() => setAiInfo(null));

    const storedJobId = localStorage.getItem('precisehire_jobId');
    if (!storedJobId) navigate('/app');
    else setJobId(storedJobId);
  }, [navigate]);

  const handleWeightageChange = (key, value) => {
    const val = Number(value);
    setWeightage((current) => ({ ...current, [key]: val }));
  };

  const addSkill = (e) => {
    if (e.key === 'Enter' && skillInput.trim()) {
      if (!form.skills.includes(skillInput.trim())) {
        setForm({ ...form, skills: [...form.skills, skillInput.trim()] });
      }
      setSkillInput('');
    }
  };

  const removeSkill = (skill) => {
    setForm({ ...form, skills: form.skills.filter(s => s !== skill) });
  };

  const handleStartScreening = async () => {
    let finalSkills = [...form.skills];
    if (skillInput.trim() && !finalSkills.includes(skillInput.trim())) {
      finalSkills.push(skillInput.trim());
    }

    if (finalSkills.length === 0) {
      if (!window.confirm("You haven't added any specific skills to match. The AI will score based on the Job Title and Description only. Continue?")) {
        return;
      }
    }

    setLoading(true);
    setError(null);
    setShowSafetyHatch(false);
    
    const statusInterval = setInterval(() => {
      setStatusIdx(prev => (prev + 1) % STATUS_MESSAGES.length);
    }, 15000);

    const hatchTimer = setTimeout(() => {
      setShowSafetyHatch(true);
    }, 45000);

    try {
      const payload = { jobId, jobDetails: { ...form, skills: finalSkills }, weightage };
      const { data } = await screenCandidates(payload);
      
      if (data && data.success) {
        localStorage.setItem('precisehire_weightage', JSON.stringify(weightage));
        localStorage.setItem('precisehire_jobDetails', JSON.stringify({ ...form, skills: finalSkills }));
        const s = data.summary || {
          total: data.totalCandidates || data.candidates?.length || 0,
          scored: data.candidates?.filter(c => c.scoringStatus === 'scored').length || 0,
          skippedNoResume: data.candidates?.filter(c => c.scoringStatus === 'skipped_no_resume').length || 0,
          scoringFailed: data.candidates?.filter(c => c.scoringStatus === 'failed').length || 0
        };
        setSummary(s);
        setScreeningComplete(true);
        setTimeout(() => navigate('/shortlist'), 3000);
      } else {
        throw new Error(data?.error || 'Screening failed on backend');
      }
    } catch (e) {
      console.error('Screening Error:', e);
      let errorMsg = 'Screening failed on backend';
      if (e.response?.status === 409) {
        errorMsg = 'Screening is already running for this job. Please wait.';
      } else if (e.response?.status === 429) {
        errorMsg = 'Too many requests. Please try again in a few minutes.';
      } else if (
        e.code === 'ECONNABORTED' ||
        e.message?.toLowerCase().includes('timeout') ||
        e.code === 'ERR_NETWORK' ||
        e.message?.toLowerCase().includes('network') ||
        (!e.response && Boolean(e.request))
      ) {
        errorMsg = 'Screening is taking longer than expected. Check the shortlist in a minute.';
      } else {
        errorMsg = e.response?.data?.error || e.message || errorMsg;
      }
      setError(errorMsg);
      setLoading(false);
    } finally {
      clearInterval(statusInterval);
      clearTimeout(hatchTimer);
    }
  };

  const hasActiveWeight = Object.values(weightage).some((value) => value > 0);
  const isFormValid = form.title && form.description.split('\n').length >= 5 && hasActiveWeight;

  const inputStyle = "w-full bg-white border border-border rounded-lg px-4 py-3 focus:border-primary focus:ring-4 focus:ring-primary/5 outline-none transition-all text-text-primary placeholder-gray-400 font-bold text-sm";
  const labelStyle = "block text-[10px] font-black text-text-secondary mb-2 uppercase tracking-widest";

  return (
    <div className="bg-surface min-h-screen pb-20 animate-fade-in-up">
      <div className="max-w-5xl mx-auto px-8 py-20">
        {/* Progress Indicator */}
        <div className="flex items-center justify-between mb-20 max-w-xs mx-auto relative">
          <div className="absolute top-1/2 left-0 w-full h-[1px] bg-border -translate-y-1/2"></div>
          <div className="flex flex-col items-center relative z-10">
            <div className="w-8 h-8 rounded-full bg-success/10 text-success flex items-center justify-center text-xs font-bold border border-success/20 bg-white shadow-saas">✓</div>
            <span className="text-[10px] font-black mt-2 text-text-secondary uppercase tracking-wider">Upload</span>
          </div>
          <div className="flex flex-col items-center relative z-10">
            <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center text-xs font-bold shadow-saas ring-4 ring-primary/10">2</div>
            <span className="text-[10px] font-black mt-2 text-text-primary uppercase tracking-wider">Screening</span>
          </div>
          <div className="flex flex-col items-center relative z-10">
            <div className="w-8 h-8 rounded-full bg-white text-text-secondary flex items-center justify-center text-xs font-bold border border-border shadow-saas">3</div>
            <span className="text-[10px] font-black mt-2 text-text-secondary uppercase tracking-wider">Shortlist</span>
          </div>
        </div>

        {error && (
          <div className="mb-10 bg-red-50 border border-red-200 rounded-xl p-6 flex items-start gap-4 text-error animate-in fade-in duration-300">
            <AlertCircle size={20} className="shrink-0 mt-0.5 text-error" />
            <div className="flex-1">
              <p className="font-bold text-sm text-error mb-1 uppercase tracking-tight">Screening failed</p>
              <p className="text-sm text-red-600 font-medium">{error}</p>
            </div>
            <button 
              onClick={() => setError(null)} 
              className="text-red-400 hover:text-red-600 transition-colors cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
          {/* Left Column: Job Details */}
          <div className="bg-white border border-border rounded-xl shadow-saas p-10 hover:shadow-saas-lg transition-all duration-300">
            <div className="flex items-center gap-3 mb-10">
              <div className="p-2 bg-primary/5 rounded-lg text-primary">
                <Briefcase size={20} />
              </div>
              <h3 className="text-xl font-bold text-text-primary tracking-tight">Job details</h3>
            </div>
            
            <div className="space-y-8">
              <div>
                <label className={labelStyle}>Job title</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className={inputStyle}
                  placeholder="e.g. Senior Frontend Engineer"
                />
              </div>

              <div>
                <label className={labelStyle}>
                  Job description <span className="text-gray-400 font-bold lowercase italic ml-1">(min 5 lines)</span>
                </label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className={`${inputStyle} h-40 resize-none leading-relaxed`}
                  placeholder="Paste the complete job description here..."
                />
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className={labelStyle}>Role bucket</label>
                  <select
                    value={form.roleBucket}
                    onChange={(e) => setForm({ ...form, roleBucket: e.target.value })}
                    className={`${inputStyle} cursor-pointer`}
                  >
                    {ROLES.map(role => <option key={role} value={role}>{role}</option>)}
                  </select>
                </div>
                <div>
                  <label className={labelStyle}>Min experience (years)</label>
                  <input
                    type="number"
                    value={form.minExperience}
                    onChange={(e) => setForm({ ...form, minExperience: parseInt(e.target.value) })}
                    className={inputStyle}
                  />
                </div>
              </div>

              <div>
                <label className={labelStyle}>
                  Required skills <span className="text-gray-400 font-bold lowercase italic ml-1">(press enter to add)</span>
                </label>
                <div className="flex flex-wrap gap-2 mb-4 mt-1">
                  {form.skills.map(skill => (
                    <span key={skill} className="bg-surface text-text-primary px-3 py-1.5 rounded-lg text-[11px] font-bold flex items-center border border-border group hover:border-primary transition-all">
                      {skill}
                      <button onClick={() => removeSkill(skill)} className="ml-2 text-text-secondary hover:text-red-500 transition-colors cursor-pointer"><X size={12} /></button>
                    </span>
                  ))}
                </div>
                <input
                  type="text"
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyDown={addSkill}
                  className={inputStyle}
                  placeholder="Typescript, AWS, React, etc."
                />
              </div>
            </div>
          </div>

          {/* Right Column: Weightage */}
          <div className="bg-white border border-border rounded-xl shadow-saas p-10 hover:shadow-saas-lg transition-all duration-300">
            <div className="flex items-center gap-3 mb-10">
              <div className="p-2 bg-primary/5 rounded-lg text-primary">
                <Settings2 size={20} />
              </div>
              <h3 className="text-xl font-bold text-text-primary tracking-tight">Scoring weightage</h3>
            </div>

            <div className="space-y-12">
              <div>
                <div className="flex justify-between items-end mb-4">
                  <label className="text-[10px] font-black text-text-secondary uppercase tracking-widest">Skills match</label>
                  <span className="text-xl font-bold text-primary">{weightage.skills}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={weightage.skills}
                  onChange={(e) => handleWeightageChange('skills', e.target.value)}
                  className="w-full h-1.5 bg-surface rounded-lg appearance-none cursor-pointer accent-primary border border-border"
                />
              </div>

              <div>
                <div className="flex justify-between items-end mb-4">
                  <label className="text-[10px] font-black text-text-secondary uppercase tracking-widest">Experience</label>
                  <span className="text-xl font-bold text-primary">{weightage.experience}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={weightage.experience}
                  onChange={(e) => handleWeightageChange('experience', e.target.value)}
                  className="w-full h-1.5 bg-surface rounded-lg appearance-none cursor-pointer accent-primary border border-border"
                />
              </div>

              <div>
                <div className="flex justify-between items-end mb-4">
                  <label className="text-[10px] font-black text-text-secondary uppercase tracking-widest">Resume quality</label>
                  <span className="text-xl font-bold text-primary">{weightage.quality}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={weightage.quality}
                  onChange={(e) => handleWeightageChange('quality', e.target.value)}
                  className="w-full h-1.5 bg-surface rounded-lg appearance-none cursor-pointer accent-primary border border-border"
                />
              </div>

              <div className="pt-6 border-t border-border text-xs text-text-secondary leading-relaxed">
                Each weight is independent (0–100). The final score uses a normalized weighted average and stays between 0 and 100.
                {!hasActiveWeight && (
                  <p className="mt-2 text-error font-bold">Set at least one weight above 0 to start screening.</p>
                )}
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4 text-xs leading-relaxed text-slate-700" role="note">
                <Info size={16} className="mt-0.5 shrink-0 text-primary" />
                <p>
                  Starting screening sends readable resume text and this job description to {aiInfo?.provider || 'the configured external AI provider'}{aiInfo?.models?.length ? ` (${aiInfo.models.join(', ')})` : ''}. Confirm your organization has approved this processing before using real candidate data. Scores support recruiter review and must not make hiring decisions automatically.
                </p>
              </div>

              <button
                onClick={handleStartScreening}
                disabled={!isFormValid || loading}
                className={`w-full py-4 rounded-lg font-bold text-sm transition-all transform active:scale-[0.98] cursor-pointer ${!isFormValid || loading ? 'bg-surface text-text-secondary cursor-not-allowed border border-border' : 'bg-primary text-white hover:bg-primary/90 shadow-saas'}`}
              >
                {loading ? (
                  <div className="flex items-center justify-center">
                    <Loader2 className="animate-spin mr-2" size={18} />
                    Analyzing resumes...
                  </div>
                ) : 'Start AI Screening'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Loading Overlay */}
      {loading && (
        <div className="fixed inset-0 bg-white/95 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="text-center max-w-md">
            {screeningComplete ? (
              <div className="w-16 h-16 bg-success/10 text-success rounded-full flex items-center justify-center mx-auto mb-8 shadow-saas border border-success/20">
                <CheckCircle size={32} />
              </div>
            ) : (
              <div className="w-16 h-16 border-4 border-surface border-t-primary rounded-full animate-spin mx-auto mb-8 shadow-saas"></div>
            )}
            <h3 className="text-2xl font-bold text-text-primary mb-3 tracking-tight">
              {screeningComplete ? 'Screening complete!' : STATUS_MESSAGES[statusIdx]}
            </h3>
            <div className="flex items-center justify-center gap-2 mb-6">
              <Sparkles className="text-primary" size={16} />
              <p className="text-primary font-bold text-[10px] uppercase tracking-widest">AI-POWERED SCREENING</p>
            </div>

            {screeningComplete && summary ? (
              <div className="bg-surface border border-border rounded-xl p-5 mb-6 text-sm text-text-primary font-medium leading-relaxed shadow-sm">
                <p className="font-bold text-[11px] uppercase tracking-wider text-text-secondary mb-1">Results summary</p>
                <p className="font-semibold text-text-primary">
                  {`${summary.total} candidates: ${summary.scored} scored, ${summary.skippedNoResume} skipped (resume unavailable), ${summary.scoringFailed} failed`}
                </p>
              </div>
            ) : (
              <p className="text-text-secondary text-sm font-medium leading-relaxed">
                Our AI models are carefully evaluating every resume against your job description. This usually takes 1-2 minutes.
              </p>
            )}
            
            {(screeningComplete || showSafetyHatch) && (
              <div className="mt-8 animate-in slide-in-from-bottom duration-500">
                <button 
                  onClick={() => navigate('/shortlist')}
                  className="bg-primary text-white px-10 py-4 rounded-lg font-bold text-sm hover:bg-primary/90 transition-all shadow-saas flex items-center gap-2 mx-auto cursor-pointer"
                >
                  {screeningComplete ? 'View ranked results' : 'Skip and view progress'} <ArrowRight size={18} />
                </button>
                {!screeningComplete && (
                  <p className="text-[10px] font-black text-text-secondary mt-4 uppercase tracking-widest italic opacity-60">Analysis is taking longer than usual.</p>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Screening;
