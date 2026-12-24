import React, { useState } from 'react';
import { motion as Motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';

const CANDIDATES = [
  { id: 'aarav', name: 'Aarav', skills: 95, experience: 60, quality: 65 },
  { id: 'meera', name: 'Meera', skills: 65, experience: 95, quality: 70 },
  { id: 'kabir', name: 'Kabir', skills: 70, experience: 65, quality: 95 },
  { id: 'zoya', name: 'Zoya', skills: 80, experience: 80, quality: 80 },
];

export const RankingDemo = () => {
  const [skillsWeight, setSkillsWeight] = useState(40);
  const [expWeight, setExpWeight] = useState(30);
  const [qualityWeight, setQualityWeight] = useState(30);

  const totalWeight = skillsWeight + expWeight + qualityWeight;

  const calculateScore = (candidate) => {
    if (totalWeight === 0) return 0;
    return Math.round(
      (candidate.skills * skillsWeight +
        candidate.experience * expWeight +
        candidate.quality * qualityWeight) /
        totalWeight
    );
  };

  const sortedCandidates = [...CANDIDATES]
    .map((c) => ({
      ...c,
      score: calculateScore(c),
    }))
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));

  const handleReset = () => {
    setSkillsWeight(40);
    setExpWeight(30);
    setQualityWeight(30);
  };

  return (
    <section
      id="demo"
      aria-labelledby="demo-heading"
      className="py-16 sm:py-24 border-t border-slate-100 scroll-mt-20"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14">
          <h2
            id="demo-heading"
            className="text-3xl sm:text-4xl font-extrabold text-[#151e2e] tracking-tight"
          >
            Try the ranking
          </h2>
          <p className="mt-3 text-base sm:text-lg text-slate-600 font-normal">
            Adjust the scoring weights to see how candidates re-order live according to your criteria.
          </p>
        </div>

        {/* Main Card */}
        <div className="bg-slate-50/70 border border-slate-200/90 rounded-3xl p-6 sm:p-10 shadow-sm">
          {/* Card Top Row: Badge & Reset Button */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-200/80">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-white text-slate-700 border border-slate-200 shadow-2xs">
              Sample data, not real candidates
            </span>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-primary hover:text-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset weights</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 pt-8 items-start">
            {/* Left: Sliders */}
            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-6 shadow-2xs">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-[#151e2e] tracking-tight">
                  Weight allocation
                </h3>
                <span className="text-xs font-medium text-slate-500">
                  Independent weights · score 0–100
                </span>
              </div>

              {/* Slider 1: Skills */}
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 mb-2">
                  <label htmlFor="skills-weight-slider">
                    Skills weight
                  </label>
                  <span className="text-[#151e2e] font-bold">{skillsWeight}</span>
                </div>
                <input
                  id="skills-weight-slider"
                  type="range"
                  min="0"
                  max="100"
                  value={skillsWeight}
                  onChange={(e) => setSkillsWeight(Number(e.target.value))}
                  aria-label="Skills weight"
                  aria-valuemin="0"
                  aria-valuemax="100"
                  aria-valuenow={skillsWeight}
                  className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                />
              </div>

              {/* Slider 2: Experience */}
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 mb-2">
                  <label htmlFor="exp-weight-slider">
                    Experience weight
                  </label>
                  <span className="text-[#151e2e] font-bold">{expWeight}</span>
                </div>
                <input
                  id="exp-weight-slider"
                  type="range"
                  min="0"
                  max="100"
                  value={expWeight}
                  onChange={(e) => setExpWeight(Number(e.target.value))}
                  aria-label="Experience weight"
                  aria-valuemin="0"
                  aria-valuemax="100"
                  aria-valuenow={expWeight}
                  className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                />
              </div>

              {/* Slider 3: Resume Quality */}
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 mb-2">
                  <label htmlFor="quality-weight-slider">
                    Resume quality weight
                  </label>
                  <span className="text-[#151e2e] font-bold">{qualityWeight}</span>
                </div>
                <input
                  id="quality-weight-slider"
                  type="range"
                  min="0"
                  max="100"
                  value={qualityWeight}
                  onChange={(e) => setQualityWeight(Number(e.target.value))}
                  aria-label="Resume quality weight"
                  aria-valuemin="0"
                  aria-valuemax="100"
                  aria-valuenow={qualityWeight}
                  className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                />
              </div>

              <p className="text-[11px] text-slate-500 leading-relaxed font-normal pt-2 border-t border-slate-100">
                Formula: (Skills &times; Ws + Experience &times; We + Quality &times; Wq) &divide; (Ws + We + Wq).
              </p>
            </div>

            {/* Right: Live Re-sorting Candidate List */}
            <div className="lg:col-span-7 space-y-3">
              {sortedCandidates.map((c, index) => (
                <Motion.div
                  layout
                  key={c.id}
                  transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                  className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-4 shadow-2xs hover:border-slate-300 transition-colors motion-reduce:transform-none motion-reduce:transition-none"
                >
                  {/* Rank badge + Candidate Name */}
                  <div className="flex items-center gap-3.5 min-w-[110px] sm:min-w-[140px]">
                    <span
                      className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black select-none shrink-0 ${
                        index === 0
                          ? 'bg-primary text-white'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      #{index + 1}
                    </span>
                    <div>
                      <h4 className="text-sm sm:text-base font-bold text-[#151e2e]">
                        {c.name}
                      </h4>
                      <div className="text-[11px] text-slate-500 hidden sm:block">
                        Applicant {c.id.toUpperCase()}
                      </div>
                    </div>
                  </div>

                  {/* Three Micro Score Bars */}
                  <div className="flex-1 grid grid-cols-3 gap-2 sm:gap-3 max-w-[280px]">
                    <div>
                      <div className="flex justify-between text-[10px] text-slate-500 mb-1">
                        <span>Skills</span>
                        <span className="font-semibold text-slate-700">{c.skills}</span>
                      </div>
                      <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-blue-500 rounded-full"
                          style={{ width: `${c.skills}%` }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-[10px] text-slate-500 mb-1">
                        <span>Exp</span>
                        <span className="font-semibold text-slate-700">{c.experience}</span>
                      </div>
                      <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-emerald-500 rounded-full"
                          style={{ width: `${c.experience}%` }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-[10px] text-slate-500 mb-1">
                        <span>Quality</span>
                        <span className="font-semibold text-slate-700">{c.quality}</span>
                      </div>
                      <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-indigo-500 rounded-full"
                          style={{ width: `${c.quality}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Overall Weighted Score */}
                  <div className="text-right pl-2 sm:pl-4 border-l border-slate-100 min-w-[60px]">
                    <div className="text-xl sm:text-2xl font-black text-primary tracking-tight leading-none">
                      {c.score}
                    </div>
                    <div className="text-[9px] uppercase font-bold text-slate-400 tracking-wider mt-1">
                      Score
                    </div>
                  </div>
                </Motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default RankingDemo;
