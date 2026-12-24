import React from 'react';
import {
  FileText,
  ListChecks,
  UploadCloud,
  Columns,
  ShieldCheck,
  FlaskConical,
} from 'lucide-react';

const FEATURES = [
  {
    icon: FileText,
    title: 'Resume fetching',
    description: 'Direct links, Google Drive and Dropbox, with scanned-PDF fallback.',
  },
  {
    icon: ListChecks,
    title: 'Matched and missing skills',
    description: 'See why a candidate scored the way they did.',
  },
  {
    icon: UploadCloud,
    title: 'Safe uploads',
    description: 'File-type checks, a row cap and duplicate detection.',
  },
  {
    icon: Columns,
    title: 'Kanban pipeline',
    description: 'ATS, Interview, Technical, custom rounds, Selected and Eliminated.',
  },
  {
    icon: ShieldCheck,
    title: 'Controlled email workflows',
    description: 'Preview stage-wide messages in dry-run mode, with duplicate protection for real delivery when enabled.',
  },
  {
    icon: FlaskConical,
    title: 'Dry-run mode',
    description: 'Test the whole flow without sending anything.',
  },
];

export const FeatureGrid = () => {
  return (
    <section
      aria-labelledby="grid-heading"
      className="py-16 sm:py-24 border-t border-slate-100"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
          <h2
            id="grid-heading"
            className="text-3xl sm:text-4xl font-extrabold text-[#151e2e] tracking-tight"
          >
            Everything between the spreadsheet and the offer.
          </h2>
          <p className="mt-3 text-base sm:text-lg text-slate-600 font-normal">
            Every feature is designed to reduce manual overhead without sacrificing hiring control.
          </p>
        </div>

        {/* 3-column Grid (2 on tablet, 1 on mobile) of equal-height soft grey cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 items-stretch">
          {FEATURES.map((feature, idx) => {
            const Icon = feature.icon;
            return (
              <div
                key={idx}
                className="bg-slate-50/70 border border-slate-200/80 rounded-2xl p-6 sm:p-7 flex flex-col justify-start h-full hover:-translate-y-0.5 hover:border-slate-300 transition-all duration-200 motion-reduce:transform-none"
              >
                <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100/60 flex items-center justify-center text-primary mb-4 shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base sm:text-lg font-bold text-[#151e2e] tracking-tight mb-2">
                  {feature.title}
                </h3>
                <p className="text-sm text-slate-600 font-normal leading-relaxed">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FeatureGrid;

