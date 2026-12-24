import React, { useState, useRef } from 'react';
import { motion as Motion, AnimatePresence } from 'framer-motion';
import { FileSpreadsheet, AlertTriangle, ArrowDownRight, CheckCircle2 } from 'lucide-react';

const TABS = [
  { id: 'import', label: 'Import' },
  { id: 'score', label: 'Score' },
  { id: 'pipeline', label: 'Pipeline' },
  { id: 'email', label: 'Email' },
];

export const FeatureTabs = () => {
  const [activeTab, setActiveTab] = useState('import');
  const [skippedOpen, setSkippedOpen] = useState(true);
  const tabRefs = useRef({});

  const handleKeyDown = (e, currentIdx) => {
    let nextIdx = currentIdx;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      nextIdx = (currentIdx + 1) % TABS.length;
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      nextIdx = (currentIdx - 1 + TABS.length) % TABS.length;
    } else if (e.key === 'Home') {
      e.preventDefault();
      nextIdx = 0;
    } else if (e.key === 'End') {
      e.preventDefault();
      nextIdx = TABS.length - 1;
    } else {
      return;
    }

    const nextTab = TABS[nextIdx];
    setActiveTab(nextTab.id);
    if (tabRefs.current[nextTab.id]) {
      tabRefs.current[nextTab.id].focus();
    }
  };

  return (
    <section
      id="features"
      aria-labelledby="features-heading"
      className="py-16 sm:py-24 border-t border-slate-100 scroll-mt-20"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-14">
          <h2
            id="features-heading"
            className="text-3xl sm:text-4xl font-extrabold text-[#151e2e] tracking-tight"
          >
            How it works in practice
          </h2>
          <p className="mt-3 text-base sm:text-lg text-slate-600 font-normal">
            Four key stages from your raw spreadsheet to confirmed decisions.
          </p>
        </div>

        {/* Tablist */}
        <div className="flex justify-center mb-8 sm:mb-12">
          <div
            role="tablist"
            aria-label="Product features"
            className="inline-flex p-1.5 rounded-2xl bg-slate-100 border border-slate-200/80 gap-1"
          >
            {TABS.map((tab, idx) => {
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  ref={(el) => {
                    tabRefs.current[tab.id] = el;
                  }}
                  role="tab"
                  id={`tab-${tab.id}`}
                  aria-selected={isSelected}
                  aria-controls={`panel-${tab.id}`}
                  tabIndex={isSelected ? 0 : -1}
                  onClick={() => setActiveTab(tab.id)}
                  onKeyDown={(e) => handleKeyDown(e, idx)}
                  className={`px-4 sm:px-6 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${
                    isSelected
                      ? 'bg-white text-[#151e2e] shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab Panels with Crossfade */}
        <div className="w-full">
          <AnimatePresence mode="wait">
            {activeTab === 'import' && (
              <Motion.div
                key="import"
                id="panel-import"
                role="tabpanel"
                aria-labelledby="tab-import"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-slate-50/70 border border-slate-200/80 rounded-3xl p-6 sm:p-10 motion-reduce:transition-none motion-reduce:opacity-100"
              >
                <div className="lg:col-span-5 text-left">
                  <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold bg-blue-50 text-primary border border-blue-100 mb-3">
                    Step 01
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-[#151e2e] tracking-tight">
                    Import candidates in bulk
                  </h3>
                  <p className="mt-4 text-base text-slate-600 font-normal leading-relaxed">
                    Upload an Excel sheet of up to 1,000 rows. Invalid or duplicate rows are skipped with a reason you can read.
                  </p>
                </div>

                <div className="lg:col-span-7">
                  {/* Built-in mock upload card with 2 rows skipped disclosure */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                    <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600">
                          <FileSpreadsheet className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="text-sm font-bold text-[#151e2e]">
                            candidates_batch_2026.xlsx
                          </div>
                          <div className="text-xs text-slate-500">
                            1.4 MB · 128 rows detected
                          </div>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        126 parsed
                      </span>
                    </div>

                    {/* Disclosure: 2 rows skipped */}
                    <div className="mt-4 bg-amber-50/60 border border-amber-200/80 rounded-xl p-4">
                      <button
                        type="button"
                        onClick={() => setSkippedOpen(!skippedOpen)}
                        aria-expanded={skippedOpen}
                        className="w-full flex items-center justify-between text-left text-xs font-bold text-amber-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded"
                      >
                        <div className="flex items-center gap-2">
                          <AlertTriangle className="w-4 h-4 text-amber-600" />
                          <span>2 rows skipped</span>
                        </div>
                        <span className="text-[11px] text-amber-700 underline font-medium">
                          {skippedOpen ? 'Hide reasons' : 'Show reasons'}
                        </span>
                      </button>

                      {skippedOpen && (
                        <div className="mt-3 space-y-2 pt-2 border-t border-amber-200/60 text-xs text-amber-800">
                          <div className="flex items-start justify-between bg-white/70 rounded-lg p-2.5 border border-amber-100">
                            <span className="font-semibold text-slate-800">Row 14</span>
                            <span className="text-slate-600">Missing resume link</span>
                          </div>
                          <div className="flex items-start justify-between bg-white/70 rounded-lg p-2.5 border border-amber-100">
                            <span className="font-semibold text-slate-800">Row 89</span>
                            <span className="text-slate-600">Duplicate email address</span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </Motion.div>
            )}

            {activeTab === 'score' && (
              <Motion.div
                key="score"
                id="panel-score"
                role="tabpanel"
                aria-labelledby="tab-score"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-slate-50/70 border border-slate-200/80 rounded-3xl p-6 sm:p-10 motion-reduce:transition-none motion-reduce:opacity-100"
              >
                <div className="lg:col-span-5 text-left">
                  <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold bg-blue-50 text-primary border border-blue-100 mb-3">
                    Step 02
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-[#151e2e] tracking-tight">
                    Weighted resume scoring
                  </h3>
                  <p className="mt-4 text-base text-slate-600 font-normal leading-relaxed">
                    Each resume gets skills, experience and quality scores plus matched and missing skills, with weights you control.
                  </p>
                </div>

                <div className="lg:col-span-7">
                  <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 text-center shadow-sm">
                    <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-100 text-primary flex items-center justify-center mx-auto mb-4">
                      <ArrowDownRight className="w-6 h-6" />
                    </div>
                    <h4 className="text-lg font-bold text-[#151e2e] mb-2">
                      Interactive ranking demo
                    </h4>
                    <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed mb-6 font-normal">
                      Adjust the sliders for skills, experience, and resume quality to see how four sample candidates re-rank live.
                    </p>
                    <a
                      href="#demo"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 transition-colors"
                    >
                      Try the ranking demo below &darr;
                    </a>
                  </div>
                </div>
              </Motion.div>
            )}

            {activeTab === 'pipeline' && (
              <Motion.div
                key="pipeline"
                id="panel-pipeline"
                role="tabpanel"
                aria-labelledby="tab-pipeline"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-slate-50/70 border border-slate-200/80 rounded-3xl p-6 sm:p-10 motion-reduce:transition-none motion-reduce:opacity-100"
              >
                <div className="lg:col-span-5 text-left">
                  <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold bg-blue-50 text-primary border border-blue-100 mb-3">
                    Step 03
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-[#151e2e] tracking-tight">
                    Visual candidate pipeline
                  </h3>
                  <p className="mt-4 text-base text-slate-600 font-normal leading-relaxed">
                    Move candidates through rounds to Selected or Eliminated.
                  </p>
                </div>

                <div className="lg:col-span-7">
                  <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
                    <img
                      src="/screenshots/pipeline.png"
                      alt="PreciseHire hiring pipeline with Selected and Eliminated columns"
                      loading="lazy"
                      width={2938}
                      height={1744}
                      className="w-full h-auto block aspect-[2938/1744] object-cover"
                    />
                  </div>
                </div>
              </Motion.div>
            )}

            {activeTab === 'email' && (
              <Motion.div
                key="email"
                id="panel-email"
                role="tabpanel"
                aria-labelledby="tab-email"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-slate-50/70 border border-slate-200/80 rounded-3xl p-6 sm:p-10 motion-reduce:transition-none motion-reduce:opacity-100"
              >
                <div className="lg:col-span-5 text-left">
                  <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold bg-blue-50 text-primary border border-blue-100 mb-3">
                    Step 04
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-[#151e2e] tracking-tight">
                    One-click stage emails
                  </h3>
                  <p className="mt-4 text-base text-slate-600 font-normal leading-relaxed">
                    Send selection or rejection emails to a whole stage at once, personalised by name, with duplicate protection and a dry-run mode.
                  </p>
                </div>

                <div className="lg:col-span-7">
                  <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
                    <img
                      src="/screenshots/bulk-email.png"
                      alt="PreciseHire bulk email modal with dry-run mode and preview"
                      loading="lazy"
                      width={2938}
                      height={1744}
                      className="w-full h-auto block aspect-[2938/1744] object-cover"
                    />
                  </div>
                </div>
              </Motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};

export default FeatureTabs;
