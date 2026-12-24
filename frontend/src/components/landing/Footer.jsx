import React from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="border-t border-slate-200 bg-white py-12 sm:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 pb-12 border-b border-slate-100">
          {/* Brand Info Column */}
          <div className="md:col-span-5">
            <Link to="/" className="inline-flex items-center gap-2 select-none mb-3">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white font-black text-base">
                P
              </div>
              <span className="text-xl font-extrabold text-[#151e2e] tracking-tight">
                Precise<span className="text-primary">Hire</span>
              </span>
            </Link>
            <p className="text-sm text-slate-500 font-normal leading-relaxed max-w-sm">
              Screen resumes against job descriptions, track applicants through custom rounds, and preview stage-wide email actions.
            </p>
          </div>

          {/* Links Columns */}
          <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-6 sm:gap-8">
            {/* Column 1: Project */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                Project
              </h3>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <a
                    href="#features"
                    className="text-slate-600 hover:text-[#151e2e] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
                  >
                    Features
                  </a>
                </li>
                <li>
                  <a
                    href="#demo"
                    className="text-slate-600 hover:text-[#151e2e] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
                  >
                    Try the ranking
                  </a>
                </li>
                <li>
                  <a
                    href="#faq"
                    className="text-slate-600 hover:text-[#151e2e] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
                  >
                    FAQ
                  </a>
                </li>
              </ul>
            </div>

            {/* Column 2: Source */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                Source
              </h3>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <a
                    href="https://github.com/Prashantsng26/Precise-Hire"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-slate-600 hover:text-[#151e2e] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
                  >
                    <span>GitHub</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </li>
              </ul>
            </div>

            {/* Column 3: App */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                App
              </h3>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <Link
                    to="/app"
                    className="text-slate-600 hover:text-[#151e2e] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
                  >
                    Sign in to the app
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>PreciseHire &copy; 2026</p>
          <p className="text-slate-400">HR pilot accounts are provisioned by the project owner.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

