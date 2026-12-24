import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AnimatedText } from '@/components/ui/animated-shiny-text';
import { TypewriterEffectSmooth } from '@/components/ui/typewriter-effect';
import { WavePath } from '@/components/ui/wave-path';

export const Hero = () => {
  const [isReducedMotion, setIsReducedMotion] = useState(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  });

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      const listener = (e) => setIsReducedMotion(e.matches);
      mediaQuery.addEventListener('change', listener);
      return () => mediaQuery.removeEventListener('change', listener);
    }
  }, []);

  // Neutralized claim: "10x Faster" -> "with Precision"
  const words = [
    { text: 'Hire' },
    { text: 'the' },
    { text: 'Right' },
    { text: 'People' },
    { text: 'with' },
    { text: 'Precision', className: 'text-primary' },
  ];

  return (
    <div className="relative isolate pt-6 bg-white hero-grid border-b border-border">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10 pb-16 sm:pt-14 sm:pb-24 text-center">
        {/* Animated Brand Header */}
        <AnimatedText
          text="PreciseHire"
          gradientColors="linear-gradient(90deg, #151e2e 25%, #2563eb 50%, #151e2e 75%)"
          gradientAnimationDuration={isReducedMotion ? 0 : 3}
          hoverEffect={!isReducedMotion}
          textClassName="text-[48px] sm:text-7xl md:text-8xl lg:text-[85px] font-black tracking-tighter select-none leading-none"
          className="py-0 mb-6"
        />

        {/* Typewriter Headline */}
        <h1 className="flex justify-center w-full">
          <TypewriterEffectSmooth
            words={words}
            delay={isReducedMotion ? 0 : 0.5}
            duration={isReducedMotion ? 0 : 2.8}
            className="text-[18px] sm:text-4xl md:text-5xl lg:text-6xl font-black tracking-tight mb-10 leading-[1.1] justify-center text-text-primary"
          />
        </h1>

        {/* Subtext from checkpoint REV */}
        <p className="mt-6 sm:mt-8 text-lg sm:text-xl text-slate-600 max-w-2xl mx-auto font-normal leading-relaxed">
          PreciseHire scores each resume against your job description, ranks the shortlist, and tracks candidates from first screen to selection.
        </p>

        {/* Buttons from checkpoint REV */}
        <div className="mt-8 sm:mt-10 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
          <Link
            to="/app"
            className="w-full sm:w-auto inline-flex items-center justify-center px-7 py-3.5 rounded-xl bg-primary text-white font-semibold text-base hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors shadow-sm"
          >
            Sign in to the app
          </Link>
          <a
            href="#features"
            className="w-full sm:w-auto inline-flex items-center justify-center px-7 py-3.5 rounded-xl bg-white border border-slate-200 text-slate-700 font-semibold text-base hover:bg-slate-50 hover:border-slate-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors shadow-sm"
          >
            See how it works
          </a>
        </div>

        {/* Small Note from checkpoint REV */}
        <p className="mt-3.5 text-xs sm:text-sm text-slate-500 font-normal">
          HR pilot access is available through an account set up by the project owner.
        </p>

        {/* Wave Path Divider */}
        <div className="flex justify-center my-10 sm:my-14 motion-reduce:hidden">
          <WavePath className="text-slate-200/80" />
        </div>

        {/* Framed Product Preview (960px max width) */}
        <div className="mt-12 sm:mt-16 w-full max-w-[960px] mx-auto text-center">
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xl overflow-hidden transition-all duration-300 hover:shadow-2xl motion-reduce:transition-none">
            {/* Slim fake browser top bar */}
            <div className="flex items-center gap-1.5 px-4 py-2.5 bg-slate-50 border-b border-slate-200/80">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-300" aria-hidden="true" />
              <span className="w-2.5 h-2.5 rounded-full bg-slate-300" aria-hidden="true" />
              <span className="w-2.5 h-2.5 rounded-full bg-slate-300" aria-hidden="true" />
              <span className="ml-2 text-[11px] font-medium text-slate-500 select-none">
                PreciseHire — Pipeline
              </span>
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
          <p className="mt-3 text-xs sm:text-sm text-text-secondary font-medium">
            Pipeline with one-click selection and rejection emails.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Hero;
