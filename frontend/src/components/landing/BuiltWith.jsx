import React from 'react';

const TECH_STACK = [
  'React',
  'Vite',
  'Tailwind CSS',
  'Node.js',
  'Express',
  'AWS DynamoDB',
  'AWS S3',
  'an OpenAI-compatible LLM API',
  'Jest',
];

export const BuiltWith = () => {
  return (
    <section
      aria-labelledby="tech-heading"
      className="py-12 sm:py-16 border-t border-slate-100"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h2
          id="tech-heading"
          className="text-2xl sm:text-3xl font-extrabold text-[#151e2e] tracking-tight mb-8"
        >
          Built with
        </h2>

        {/* Row of plain text chips with no logos */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 max-w-4xl mx-auto">
          {TECH_STACK.map((tech) => (
            <span
              key={tech}
              className="inline-flex items-center px-4 py-2 rounded-full bg-slate-100 border border-slate-200/80 text-xs sm:text-sm font-medium text-slate-700 select-none shadow-2xs"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
};

export default BuiltWith;

