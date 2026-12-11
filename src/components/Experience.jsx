import { Briefcase, Calendar, MapPin, Sparkles, Terminal } from 'lucide-react';
import { experienceData as defaultExperienceData } from '../data/portfolioData';
import Reveal from './Reveal';
import SectionHeading from './SectionHeading';

const categoryIcons = {
  Internship: Briefcase,
  Workshop: Sparkles,
  'Technical Experience': Terminal,
};

export default function Experience({ experienceData = defaultExperienceData }) {
  return (
    <section id="experience" className="relative py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Experience"
            title="Internships, Workshops & Technical Experience"
            subtitle="Editable placeholders ready for internships, hands-on technical workshops, and campus engineering roles."
          />
        </Reveal>

        <div className="space-y-6">
          {experienceData.map((item, index) => {
            const Icon = categoryIcons[item.category] || Briefcase;

            return (
              <Reveal key={item.id} delay={index * 80}>
                <article className="group rounded-2xl border border-white/10 bg-[#0d1018]/90 p-6 sm:p-7 transition-all duration-300 hover:border-blue-500/30 hover:bg-[#111521]">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div className="flex items-start gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-blue-500/25 bg-gradient-to-br from-blue-500/15 to-purple-500/15 text-blue-300 transition-transform duration-300 group-hover:scale-105">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <div>
                        <div className="mb-1.5 flex flex-wrap items-center gap-2">
                          <span className="rounded-full border border-blue-500/20 bg-blue-500/10 px-2.5 py-0.5 text-[11px] font-medium text-blue-300">
                            {item.category}
                          </span>
                          <span className="rounded-full border border-amber-500/20 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-medium text-amber-300">
                            Editable Placeholder
                          </span>
                        </div>
                        <h3 className="font-display text-lg font-bold text-white sm:text-xl">
                          {item.role}
                        </h3>
                        <p className="mt-1 text-sm font-medium text-purple-300">
                          {item.organization}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 sm:flex-col sm:items-end sm:gap-1.5">
                      <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1 text-xs font-medium text-slate-300">
                        <Calendar className="h-3.5 w-3.5 text-blue-400" aria-hidden="true" />
                        <span>{item.duration}</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                        <MapPin className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                        <span>{item.location}</span>
                      </span>
                    </div>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-slate-300">
                    {item.description}
                  </p>

                  {item.highlights?.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {item.highlights.map((hl) => (
                        <span
                          key={hl}
                          className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1 text-xs text-slate-400"
                        >
                          {hl}
                        </span>
                      ))}
                    </div>
                  )}
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
