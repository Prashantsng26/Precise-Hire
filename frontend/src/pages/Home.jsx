import React from 'react';
import { Link } from 'react-router-dom';
import {
  Upload,
  Settings,
  Zap,
  UserCheck,
  ListChecks,
  ShieldCheck,
  FlaskConical
} from 'lucide-react';
import { TypewriterEffectSmooth } from '@/components/ui/typewriter-effect';
import { WavePath } from '@/components/ui/wave-path';
import TrueFocus from '@/components/ui/TrueFocus';
import LogoLoop from '@/components/ui/LogoLoop';
import { AnimatedText } from '@/components/ui/animated-shiny-text';

const ImpactAnalyticsChart = () => {
  return (
    <div className="w-full mt-8 sm:mt-12 text-left font-sans">
      {/* Clean white card with subtle border and soft shadow */}
      <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 md:p-10 shadow-sm">
        
        {/* TOP PART — Two column layout */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 pb-6 border-b border-slate-100 items-start md:items-center">
          {/* Left Column */}
          <div className="md:col-span-8">
            <h3 className="text-2xl sm:text-3xl font-black text-[#151e2e] tracking-tight">
              What PreciseHire automates
            </h3>
            <p className="text-slate-500 text-sm sm:text-base font-medium mt-1.5 leading-relaxed">
              From Excel upload to ranked shortlist — here is what changes for your HR team
            </p>
          </div>
          
          {/* Right Column */}
          <div className="md:col-span-4 md:text-right">
            <div className="text-xs sm:text-sm font-semibold text-slate-500 uppercase tracking-wider">
              FROM EXCEL UPLOAD TO RANKED SHORTLIST
            </div>
          </div>
        </div>

        {/* MIDDLE PART — 4-column grid of equal-height cards */}
        <div className="py-6 sm:py-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 items-stretch">
            {[
              {
                num: "01",
                title: "Resume Screening",
                manual: "Read every resume",
                ai: "LLM scoring with matched/missing skills",
              },
              {
                num: "02",
                title: "Email Writing",
                manual: "Type each mail",
                ai: "Templates, name filled in",
              },
              {
                num: "03",
                title: "Candidate Emails",
                manual: "One by one",
                ai: "One click per stage",
              },
              {
                num: "04",
                title: "Round Tracking",
                manual: "Spreadsheets",
                ai: "Kanban board",
              },
            ].map((step, idx) => (
              <div
                key={idx}
                className="h-full bg-slate-50/70 border border-slate-100 rounded-2xl p-5 flex flex-col justify-between hover:border-slate-200 hover:shadow-sm transition-all duration-300"
              >
                <div>
                  {/* Step Number Badge & Title */}
                  <div className="flex items-center gap-2.5 mb-4">
                    <span className="flex items-center justify-center w-7 h-7 rounded-lg bg-slate-200/70 text-xs font-black text-slate-700 select-none shrink-0">
                      {step.num}
                    </span>
                    <h4 className="font-bold text-sm sm:text-base text-[#151e2e] tracking-tight leading-snug">
                      {step.title}
                    </h4>
                  </div>

                  {/* Two Stacked Rows: BEFORE and WITH PRECISEHIRE */}
                  <div className="space-y-3">
                    {/* Row 1: BEFORE */}
                    <div>
                      <span className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1">
                        BEFORE
                      </span>
                      <div className="bg-red-50/80 border border-red-100 rounded-lg px-3 py-2 text-xs font-semibold text-red-700 leading-relaxed">
                        {step.manual}
                      </div>
                    </div>

                    {/* Row 2: WITH PRECISEHIRE */}
                    <div>
                      <span className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1">
                        WITH PRECISEHIRE
                      </span>
                      <div className="bg-emerald-50/80 border border-emerald-100 rounded-lg px-3 py-2 text-xs font-semibold text-emerald-800 leading-relaxed">
                        {step.ai}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* BOTTOM PART — Three equal feature cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5 pt-6 border-t border-slate-100">
          {[
            {
              title: "Skills",
              description: "Matched and missing, per candidate",
              icon: <ListChecks className="w-5 h-5 text-primary" />,
            },
            {
              title: "Safe",
              description: "Duplicate-safe bulk emails",
              icon: <ShieldCheck className="w-5 h-5 text-primary" />,
            },
            {
              title: "Dry run",
              description: "Test the flow without sending",
              icon: <FlaskConical className="w-5 h-5 text-primary" />,
            },
          ].map((item, idx) => (
            <div
              key={idx}
              className="bg-slate-50/70 border border-slate-200/80 rounded-2xl p-5 flex flex-col justify-start h-full hover:-translate-y-0.5 transition-transform duration-200 motion-reduce:transform-none"
            >
              <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center text-primary mb-3">
                {item.icon}
              </div>
              <h4 className="text-base font-bold text-[#151e2e] tracking-tight mb-1">
                {item.title}
              </h4>
              <p className="text-xs sm:text-sm text-slate-500 font-medium leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
};

const Home = () => {
  const words = [
    { text: "Hire" },
    { text: "the" },
    { text: "Right" },
    { text: "People" },
    { text: "10x" },
    { text: "Faster", className: "text-primary" }
  ];

  return (
    <div className="bg-white relative font-sans animate-fade-in-up">
      <div className="relative z-10">
        {/* Hero Section */}
        <div className="relative isolate pt-6 bg-white hero-grid border-b border-border">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10 pb-16 sm:pt-14 sm:pb-20 text-center">
            <AnimatedText
              text="PreciseHire"
              gradientColors="linear-gradient(90deg, #151e2e 25%, #2563eb 50%, #151e2e 75%)"
              gradientAnimationDuration={3}
              hoverEffect={true}
              textClassName="text-[48px] sm:text-7xl md:text-8xl lg:text-[85px] font-black tracking-tighter select-none leading-none"
              className="py-0 mb-6"
            />

            <h1 className="flex justify-center w-full">
              <TypewriterEffectSmooth
                words={words}
                delay={0.5}
                duration={2.8}
                className="text-[18px] sm:text-4xl md:text-5xl lg:text-6xl font-black tracking-tight mb-10 leading-[1.1] justify-center text-text-primary"
              />
            </h1>

            <p className="mt-10 text-xl leading-8 text-text-secondary max-w-3xl mx-auto font-medium">
              PreciseHire automates your entire hiring pipeline — from Excel upload to offer letter. Upload candidate sheets, set your JD and scoring weightage, and let AI rank the best matches against your job description.
            </p>
            <div className="mt-10 flex items-center justify-center gap-x-6">
              <Link
                to="/app"
                className="rounded-lg bg-primary px-8 py-4 text-lg font-bold text-white shadow-saas hover:bg-primary/90 transition-all transform active:scale-95 cursor-pointer inline-flex items-center justify-center"
              >
                Start Screening
              </Link>
              <a 
                href="#how-it-works" 
                className="rounded-lg px-8 py-4 text-lg font-bold text-primary border border-primary hover:bg-primary/5 transition-all flex items-center gap-2 cursor-pointer"
              >
                See How It Works
              </a>
            </div>

            {/* Hero Product Preview: Framed Screenshot */}
            <div className="mt-12 sm:mt-16 w-full max-w-[1100px] mx-auto text-center">
              <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xl overflow-hidden transition-all duration-300 hover:shadow-2xl motion-reduce:transition-none">
                {/* Slim fake browser top bar */}
                <div className="flex items-center gap-1.5 px-4 py-2.5 bg-slate-50 border-b border-slate-200/80">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-300"></span>
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-300"></span>
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-300"></span>
                  <span className="ml-2 text-[11px] font-medium text-slate-400 select-none">
                    precisehire.app/pipeline
                  </span>
                </div>

                {/* Screenshot Image */}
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

            <div className="flex justify-center my-10 sm:my-14">
              <WavePath className="text-slate-200/80" />
            </div>
            
            <div className="max-w-5xl mx-auto w-full">
              <ImpactAnalyticsChart />
            </div>
          </div>
        </div>

        {/* Trusted By Section */}
        <div className="py-12 bg-surface border-b border-border">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <p className="text-center text-[10px] font-black leading-8 text-text-secondary uppercase tracking-[0.25em] mb-8">
              BUILT ON ENTERPRISE-GRADE INFRASTRUCTURE
            </p>
            <div className="opacity-45 select-none pointer-events-none">
              <LogoLoop
                logos={[
                  { node: <span className="font-black text-2xl tracking-tighter italic text-[#151e2e]">NVIDIA</span>, title: "NVIDIA" },
                  { node: <span className="font-black text-2xl tracking-tighter text-[#151e2e]">META</span>, title: "META" },
                  { node: <span className="font-black text-2xl tracking-tighter italic text-[#151e2e]">AWS</span>, title: "AWS" },
                  { node: <span className="font-black text-2xl tracking-tighter text-[#151e2e]">STRIPE</span>, title: "STRIPE" },
                  { node: <span className="font-black text-2xl tracking-tighter italic text-[#151e2e]">AIRBNB</span>, title: "AIRBNB" },
                ]}
                speed={50}
                direction="left"
                logoHeight={32}
                gap={70}
                fadeOut={true}
                fadeOutColor="#f8fafc"
                ariaLabel="Enterprise infrastructure partners"
              />
            </div>
          </div>
        </div>

        {/* How It Works Section */}
        <div id="how-it-works" className="py-16 sm:py-24 bg-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16 sm:mb-20">
              <div className="mb-4">
                <TrueFocus 
                  sentence="How PreciseHire Works"
                  manualMode={false}
                  blurAmount={4}
                  borderColor="#2563eb"
                  glowColor="rgba(37, 99, 235, 0.15)"
                  animationDuration={0.5}
                  pauseBetweenAnimations={1.0}
                />
              </div>
              <p className="text-lg text-text-secondary font-medium">Four simple steps to find your best candidates</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8 lg:gap-10">
              {[
                {
                  step: "01",
                  icon: <Upload className="h-6 w-6 text-primary group-hover:text-white transition-colors duration-300" />,
                  title: "Upload Candidates",
                  description: "Import your Excel sheet with candidate names, emails and resume links."
                },
                {
                  step: "02",
                  icon: <Settings className="h-6 w-6 text-primary group-hover:text-white transition-colors duration-300" />,
                  title: "Set Your Criteria",
                  description: "Enter the job description, required skills, and choose how to weight skills and experience."
                },
                {
                  step: "03",
                  icon: <Zap className="h-6 w-6 text-primary group-hover:text-white transition-colors duration-300" />,
                  title: "AI Scores Everyone",
                  description: "An LLM reads each resume and scores it against your job description."
                },
                {
                  step: "04",
                  icon: <UserCheck className="h-6 w-6 text-primary group-hover:text-white transition-colors duration-300" />,
                  title: "Review and Hire",
                  description: "See your ranked shortlist, move candidates through rounds, and email selected and rejected candidates in one click."
                }
              ].map((item, idx) => (
                <div
                  key={idx}
                  className="relative group p-6 sm:p-8 bg-surface border border-border rounded-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-saas-lg motion-reduce:transform-none motion-reduce:transition-none"
                >
                  <div className="mb-6 flex items-center justify-between">
                    <div className="w-12 h-12 bg-primary/5 rounded-lg flex items-center justify-center group-hover:bg-primary transition-all duration-300">
                      {item.icon}
                    </div>
                    <span className="text-4xl font-black text-primary/10 group-hover:text-primary/20 transition-colors">{item.step}</span>
                  </div>
                  <h3 className="text-lg font-bold text-text-primary mb-3">{item.title}</h3>
                  <p className="text-text-secondary text-sm leading-relaxed font-medium">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Stats Section */}
        <div className="py-12 sm:py-16 bg-surface border-t border-border">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-border">
              <div className="text-center py-8 md:py-4 px-6 flex flex-col justify-start">
                <dd className="text-5xl sm:text-6xl font-black text-text-primary mb-2 tracking-tight">1,000</dd>
                <dt className="text-xs font-black uppercase tracking-[0.2em] text-text-secondary mb-3">CANDIDATES PER UPLOAD</dt>
                <p className="text-text-secondary text-sm font-medium leading-relaxed max-w-xs mx-auto">Excel sheets up to 1,000 rows, with a reason for every skipped row.</p>
              </div>
              <div className="text-center py-8 md:py-4 px-6 flex flex-col justify-start">
                <dd className="text-5xl sm:text-6xl font-black text-text-primary mb-2 tracking-tight">3</dd>
                <dt className="text-xs font-black uppercase tracking-[0.2em] text-text-secondary mb-3">SCORING DIMENSIONS</dt>
                <p className="text-text-secondary text-sm font-medium leading-relaxed max-w-xs mx-auto">Skills, experience and resume quality, with your own weights.</p>
              </div>
              <div className="text-center py-8 md:py-4 px-6 flex flex-col justify-start">
                <dd className="text-5xl sm:text-6xl font-black text-text-primary mb-2 tracking-tight">1 click</dd>
                <dt className="text-xs font-black uppercase tracking-[0.2em] text-text-secondary mb-3">PER STAGE EMAILS</dt>
                <p className="text-text-secondary text-sm font-medium leading-relaxed max-w-xs mx-auto">Selection and rejection emails, personalised by name.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="py-10 text-center border-t border-border bg-white">
          <p className="text-text-secondary text-[10px] font-black uppercase tracking-widest">
            PreciseHire © 2026 · AI-Powered Recruitment
          </p>
        </footer>
      </div>
    </div>
  );
};

export default Home;
