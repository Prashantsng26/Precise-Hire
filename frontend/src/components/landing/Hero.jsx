import React from 'react';
import { Link } from 'react-router-dom';

export const Hero = () => {
  return (
    <section
      aria-labelledby="hero-title"
      className="relative pt-12 sm:pt-20 pb-16 sm:pb-24 overflow-hidden"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {/* Large H1 in sentence case */}
        <h1
          id="hero-title"
          className="text-4xl sm:text-5xl md:text-6xl lg:text-[64px] font-extrabold text-[#151e2e] tracking-tight leading-[1.12] max-w-4xl mx-auto"
        >
          Screen resumes. Run the pipeline. Email everyone in one click.
        </h1>

        {/* Subtext */}
        <p className="mt-6 sm:mt-8 text-lg sm:text-xl text-slate-600 max-w-2xl mx-auto font-normal leading-relaxed">
          PreciseHire scores each resume against your job description, ranks the shortlist, and tracks candidates from first screen to selection.
        </p>

        {/* Buttons */}
        <div className="mt-8 sm:mt-10 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
          <Link
            to="/app"
            className="w-full sm:w-auto inline-flex items-center justify-center px-7 py-3.5 rounded-xl bg-primary text-white font-semibold text-base hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors shadow-sm"
          >
            Open the app
          </Link>
          <a
            href="#features"
            className="w-full sm:w-auto inline-flex items-center justify-center px-7 py-3.5 rounded-xl bg-white border border-slate-200 text-slate-700 font-semibold text-base hover:bg-slate-50 hover:border-slate-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors shadow-sm"
          >
            See how it works
          </a>
        </div>

        {/* Small Note */}
        <p className="mt-3.5 text-xs sm:text-sm text-slate-500 font-normal">
          Demo project. No login yet.
        </p>

        {/* Framed Product Preview */}
        <div className="mt-12 sm:mt-16 w-full max-w-[1100px] mx-auto text-center">
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-saas-lg overflow-hidden transition-all duration-300 hover:shadow-xl motion-reduce:transition-none">
            {/* Slim fake browser top bar */}
            <div className="flex items-center gap-1.5 px-4 py-2.5 bg-slate-50 border-b border-slate-200/80">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-300" aria-hidden="true" />
              <span className="w-2.5 h-2.5 rounded-full bg-slate-300" aria-hidden="true" />
              <span className="w-2.5 h-2.5 rounded-full bg-slate-300" aria-hidden="true" />
              <div className="ml-3 px-3 py-0.5 rounded-md bg-white border border-slate-200/60 text-[11px] font-medium text-slate-400 select-none max-w-[200px] truncate">
                precisehire.app/pipeline
              </div>
            </div>

            {/* Product Screenshot */}
            <img
              src="/screenshots/pipeline.png"
              alt="PreciseHire hiring pipeline with Selected and Eliminated columns and bulk email buttons"
              loading="lazy"
              width={2938}
              height={1744}
              className="w-full h-auto block aspect-[2938/1744] object-cover"
            />
          </div>

          {/* Caption */}
          <p className="mt-3 text-xs sm:text-sm text-slate-500 font-medium">
            Pipeline with one-click selection and rejection emails.
          </p>
        </div>
      </div>
    </section>
  );
};

export default Hero;

