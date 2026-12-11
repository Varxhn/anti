import { Calendar, GraduationCap, MapPin } from 'lucide-react';
import { educationData as defaultEducationData } from '../data/portfolioData';
import Reveal from './Reveal';
import SectionHeading from './SectionHeading';

export default function Education({ educationData = defaultEducationData }) {
  return (
    <section id="education" className="relative py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Education"
            title="Academic Background"
            subtitle="Structured engineering education combining computer science foundations with business systems."
          />
        </Reveal>

        <div className="relative pl-6 sm:pl-10">
          {/* Vertical timeline line */}
          <div
            aria-hidden="true"
            className="absolute top-2 bottom-2 left-2.5 w-px bg-gradient-to-b from-blue-500 via-purple-500/60 to-transparent sm:left-4"
          />

          <div className="space-y-8">
            {educationData.map((edu, index) => (
              <Reveal key={edu.id} delay={index * 90}>
                <article className="relative rounded-2xl border border-white/10 bg-[#0d1018]/90 p-6 sm:p-8 transition-all duration-300 hover:border-blue-500/30 hover:bg-[#111521]">
                  {/* Timeline dot */}
                  <span
                    aria-hidden="true"
                    className={`absolute top-8 -left-[22px] flex h-4 w-4 items-center justify-center rounded-full border-2 sm:-left-[32px] ${
                      edu.isPlaceholder
                        ? 'border-slate-500 bg-[#06070a]'
                        : 'border-blue-400 bg-blue-500/30 shadow-[0_0_12px_rgba(59,130,246,0.5)]'
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        edu.isPlaceholder ? 'bg-slate-400' : 'bg-blue-300'
                      }`}
                    />
                  </span>

                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="mb-2 flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
                            edu.isPlaceholder
                              ? 'border border-amber-500/20 bg-amber-500/10 text-amber-300'
                              : 'border border-blue-500/25 bg-blue-500/10 text-blue-300'
                          }`}
                        >
                          <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{edu.status}</span>
                        </span>
                      </div>

                      <h3 className="font-display text-xl font-bold text-white sm:text-2xl">
                        {edu.degree}
                      </h3>

                      <p className="mt-1.5 flex items-center gap-2 text-base font-medium text-purple-300">
                        <MapPin className="h-4 w-4 shrink-0 text-purple-400" aria-hidden="true" />
                        <span>{edu.institution}</span>
                      </p>
                    </div>

                    <div className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-sm font-medium text-slate-200">
                      <Calendar className="h-4 w-4 text-blue-400" aria-hidden="true" />
                      <span>{edu.period}</span>
                    </div>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
                    {edu.description}
                  </p>

                  {edu.editableNote && (
                    <p className="mt-4 rounded-xl border border-dashed border-white/15 bg-white/[0.02] px-4 py-2.5 text-xs text-slate-400">
                      {edu.editableNote}
                    </p>
                  )}
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
