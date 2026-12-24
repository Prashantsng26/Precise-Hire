import React, { useState } from 'react';
import { motion as Motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ExternalLink } from 'lucide-react';

const FAQS = [
  {
    q: 'Does it send real emails?',
    a: 'Email actions run in dry-run mode by default. In that mode, the app shows what it would send and does not deliver email or move candidates to another stage.',
  },
  {
    q: 'Which AI model does it use?',
    a: 'Any OpenAI-compatible model. The model, endpoint and key are configured with environment variables.',
  },
  {
    q: 'Where does resume text go?',
    a: 'Resume text is sent to the configured LLM provider to be scored.',
  },
  {
    q: 'Can I use the app without an account?',
    a: 'No. Sign-in is required to use the app. HR pilot accounts are set up by the project owner; the ranking preview on this page uses sample data.',
  },
  {
    q: 'Is the source available?',
    isLink: true,
  },
];

export const FaqAccordion = () => {
  const [openIndex, setOpenIndex] = useState(null);

  const toggleAccordion = (idx) => {
    setOpenIndex(openIndex === idx ? null : idx);
  };

  return (
    <section
      id="questions"
      aria-labelledby="faq-heading"
      className="py-16 sm:py-24 border-t border-slate-100 scroll-mt-20"
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14">
          <h2
            id="faq-heading"
            className="text-3xl sm:text-4xl font-extrabold text-[#151e2e] tracking-tight"
          >
            Questions
          </h2>
          <p className="mt-3 text-base sm:text-lg text-slate-600 font-normal">
            Honest answers about the architecture, privacy, and how to use the demo.
          </p>
        </div>

        {/* Accordion List */}
        <div className="space-y-3">
          {FAQS.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={idx}
                className="bg-slate-50/70 border border-slate-200/80 rounded-2xl overflow-hidden transition-colors"
              >
                <button
                  type="button"
                  id={`faq-button-${idx}`}
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${idx}`}
                  onClick={() => toggleAccordion(idx)}
                  className="w-full flex items-center justify-between p-5 sm:p-6 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                >
                  <span className="text-base sm:text-lg font-bold text-[#151e2e] pr-4">
                    {faq.q}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-slate-500 shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-primary' : ''
                    } motion-reduce:transition-none`}
                    aria-hidden="true"
                  />
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <Motion.div
                      id={`faq-panel-${idx}`}
                      role="region"
                      aria-labelledby={`faq-button-${idx}`}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: 'easeInOut' }}
                      className="overflow-hidden motion-reduce:transition-none motion-reduce:opacity-100"
                    >
                      <div className="px-5 pb-6 sm:px-6 sm:pb-6 pt-0 text-sm sm:text-base text-slate-600 leading-relaxed border-t border-slate-200/50 mt-1">
                        {faq.isLink ? (
                          <p>
                            Yes, on{' '}
                            <a
                              href="https://github.com/Prashantsng26/Precise-Hire"
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-semibold text-primary hover:text-blue-700 underline underline-offset-2 inline-flex items-center gap-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
                            >
                              GitHub
                              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                            </a>
                            .
                          </p>
                        ) : (
                          <p>{faq.a}</p>
                        )}
                      </div>
                    </Motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FaqAccordion;
