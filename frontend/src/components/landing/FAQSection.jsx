import React from 'react';
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from '@/components/ui/accordion';

const FAQ_ITEMS = [
  {
    id: 'item-1',
    question: 'Does it send real emails?',
    answer:
      'Email actions run in dry-run mode by default. In that mode, the app shows what it would send and does not deliver email or move candidates to another stage.',
  },
  {
    id: 'item-2',
    question: 'Which AI model does it use?',
    answer:
      'Any OpenAI-compatible model. The model, endpoint and key are set with environment variables on the server.',
  },
  {
    id: 'item-3',
    question: 'Where does resume text go?',
    answer:
      'Resume text is sent to the configured LLM provider to be scored.',
  },
  {
    id: 'item-4',
    question: 'Can I use the app without an account?',
    answer:
      'No. Sign-in is required to use the app. Test accounts are currently set up by the project owner; the ranking demo on this page uses sample data.',
  },
  {
    id: 'item-5',
    question: 'Is the source available?',
    isLink: true,
  },
];

export const FAQSection = () => {
  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="py-16 md:py-24 border-t border-slate-100 scroll-mt-20"
    >
      <div className="mx-auto max-w-5xl px-4 md:px-6">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-10 md:mb-14">
          <h2
            id="faq-heading"
            className="text-4xl font-semibold text-[#151e2e] tracking-tight"
          >
            Frequently asked questions
          </h2>
          <p className="mt-3 text-base sm:text-lg text-slate-600 font-normal">
            Straight answers about the demo, privacy and how it works.
          </p>
        </div>

        {/* Accordion Card */}
        <div className="rounded-2xl border border-slate-200/90 shadow-sm px-8 py-3 bg-white">
          <Accordion type="single" collapsible className="w-full">
            {FAQ_ITEMS.map((item) => (
              <AccordionItem
                key={item.id}
                value={item.id}
                className="border-b border-dotted border-slate-200 last:border-b-0"
              >
                <AccordionTrigger className="cursor-pointer text-base hover:no-underline text-left text-[#151e2e] py-5">
                  {item.question}
                </AccordionTrigger>
                <AccordionContent className="text-slate-600 font-normal pb-5">
                  {item.isLink ? (
                    <p className="text-base leading-relaxed">
                      Yes, on{' '}
                      <a
                        href="https://github.com/Prashantsng26/Precise-Hire"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary font-medium hover:underline"
                      >
                        GitHub
                      </a>
                      .
                    </p>
                  ) : (
                    <p className="text-base leading-relaxed">{item.answer}</p>
                  )}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>

        {/* Below Card */}
        <div className="text-center mt-8">
          <p className="text-sm sm:text-base text-slate-500 font-normal">
            More questions?{' '}
            <a
              href="https://github.com/Prashantsng26/Precise-Hire"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary font-medium hover:underline"
            >
              See the project on GitHub.
            </a>
          </p>
        </div>
      </div>
    </section>
  );
};

export default FAQSection;

