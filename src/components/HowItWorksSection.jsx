import React from 'react';
import { MessageSquareText, ListChecks, Send } from 'lucide-react';
import { Reveal } from './Reveal.jsx';

const STEPS = [
  {
    num: '1',
    icon: MessageSquareText,
    title: 'Describe it',
    line: 'Write what you need and what you offer in plain words—no long forms or directory filters.',
  },
  {
    num: '2',
    icon: ListChecks,
    title: 'See who fits and why',
    line: 'We remove companies that miss your must-have rules and show plain reasons for every score.',
  },
  {
    num: '3',
    icon: Send,
    title: 'Send a ready introduction',
    line: 'Review a drafted message mentioning why you match, edit it in seconds, and start talking.',
  },
];

export default function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="scroll-mt-20 border-t border-hairline bg-alt py-16 lg:py-24"
    >
      <Reveal className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="eyebrow text-green-ink">
            How DealFlow works
          </p>
          <h2
            id="how-it-works-heading"
            className="font-heading mt-2 text-[28px] sm:text-[36px] lg:text-[40px] font-semibold tracking-[-0.02em] leading-[1.2] text-heading [text-wrap:balance]"
          >
            Three simple steps from a plain note to a real business call.
          </h2>
        </div>

        <ol className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
          {STEPS.map(({ num, icon: Icon, title, line }) => (
            <li
              key={num}
              className="rounded-[14px] bg-surface border border-hairline shadow-soft hover:shadow-card-hover transition-[box-shadow,transform] duration-200 motion-safe:hover:-translate-y-1 p-6 flex flex-col"
            >
              <div className="flex items-center justify-between gap-3">
                <div
                  className="inline-flex items-center justify-center w-12 h-12 rounded-[12px] bg-surface border border-hairline shadow-soft text-brand shrink-0"
                  aria-hidden="true"
                >
                  <Icon className="w-5 h-5" strokeWidth={1.75} />
                </div>
                <span className="font-heading text-[14px] font-semibold tabular-nums text-green-ink rounded-full bg-brand-tint px-3 py-0.5">
                  Step {num}
                </span>
              </div>
              <h3 className="font-heading mt-5 text-[24px] sm:text-[26px] font-semibold leading-[1.3] text-heading">
                {title}
              </h3>
              <p className="mt-2 font-body text-base sm:text-lg leading-[1.6] text-body">{line}</p>
            </li>
          ))}
        </ol>
      </Reveal>
    </section>
  );
}
