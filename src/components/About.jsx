import { Brain, Code2, Cpu, Target, UserCheck } from 'lucide-react';
import {
  aboutData as defaultAboutData,
  personalInfo as defaultPersonalInfo,
} from '../data/portfolioData';
import Reveal from './Reveal';
import SectionHeading from './SectionHeading';

const iconMap = {
  blue: Code2,
  purple: Brain,
  indigo: Cpu,
};

export default function About({
  aboutData = defaultAboutData,
  personalInfo = defaultPersonalInfo,
}) {
  return (
    <section id="about" className="relative py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="About Me"
            title="Bridging Computer Science & Business Systems"
            subtitle="Building strong engineering fundamentals while staying focused on practical, real-world impact."
          />
        </Reveal>

        <div className="grid gap-8 lg:grid-cols-12">
          <Reveal className="lg:col-span-7" delay={60}>
            <div className="h-full rounded-2xl border border-white/10 bg-[#0d1018]/90 p-6 sm:p-8 shadow-xl">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-blue-500/30 bg-blue-500/15 text-blue-300">
                    <UserCheck className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="font-display text-lg font-bold text-white">
                    {personalInfo.name}
                  </span>
                </div>
                <span className="rounded-full border border-purple-500/25 bg-purple-500/10 px-3 py-1 text-xs font-medium text-purple-200">
                  B.Tech CSBS &apos;28 • TCE
                </span>
              </div>

              <div className="space-y-5 text-base leading-relaxed text-slate-300">
                <p>{aboutData.intro}</p>
                <p>{aboutData.interests}</p>
              </div>

              <div className="mt-7 rounded-xl border border-blue-500/20 bg-gradient-to-br from-blue-500/[0.08] to-purple-500/[0.08] p-5">
                <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-blue-200">
                  <Target className="h-4 w-4 text-blue-400" aria-hidden="true" />
                  <span>Career Objectives</span>
                </div>
                <p className="text-sm leading-relaxed text-slate-300">
                  {aboutData.careerObjective}
                </p>
              </div>
            </div>
          </Reveal>

          <div className="flex flex-col gap-4 lg:col-span-5">
            {aboutData.pillars.map((pillar, idx) => {
              const Icon = iconMap[pillar.accent] || Code2;
              return (
                <Reveal key={pillar.title} delay={100 + idx * 70}>
                  <div className="group rounded-2xl border border-white/10 bg-[#0d1018]/80 p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-blue-500/30 hover:bg-[#111521]">
                    <div className="flex items-start gap-4">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-gradient-to-br from-blue-500/15 to-purple-500/15 text-blue-300 transition-transform duration-300 group-hover:scale-105">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <div>
                        <h3 className="font-display text-base font-semibold text-white">
                          {pillar.title}
                        </h3>
                        <p className="mt-1 text-sm leading-relaxed text-slate-400">
                          {pillar.description}
                        </p>
                      </div>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
