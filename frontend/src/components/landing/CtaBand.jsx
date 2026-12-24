import React from 'react';
import { Link } from 'react-router-dom';

export const CtaBand = () => {
  return (
    <section
      aria-labelledby="cta-heading"
      className="py-16 sm:py-24 border-t border-slate-100"
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-slate-50/70 border border-slate-200/90 rounded-3xl p-8 sm:p-14 text-center shadow-sm">
          <h2
            id="cta-heading"
            className="text-3xl sm:text-4xl font-extrabold text-[#151e2e] tracking-tight max-w-xl mx-auto"
          >
            Want to try PreciseHire with your team?
          </h2>
          <p className="mt-3 text-base sm:text-lg text-slate-600 font-normal max-w-md mx-auto">
            Sign in with an HR pilot account to test the recruiting workflow. The public ranking preview uses sample data.
          </p>

          <div className="mt-8 flex justify-center">
            <Link
              to="/app"
              className="inline-flex items-center justify-center px-8 py-3.5 rounded-xl bg-primary text-white font-semibold text-base hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors shadow-sm"
            >
              Sign in to the app
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CtaBand;

