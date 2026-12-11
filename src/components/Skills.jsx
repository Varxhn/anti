import {
  Code,
  Cpu,
  Database,
  Globe,
  Wrench,
} from 'lucide-react';
import { skillCategories as defaultSkillCategories } from '../data/portfolioData';
import Reveal from './Reveal';
import SectionHeading from './SectionHeading';

const categoryIcons = {
  languages: Code,
  web: Globe,
  database: Database,
  tools: Wrench,
  other: Cpu,
};

export default function Skills({ skillCategories = defaultSkillCategories }) {
  return (
    <section id="skills" className="relative py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Technical Skills"
            title="Core Stack & Competencies"
            subtitle="Languages, web technologies, databases, and engineering fundamentals I work with."
          />
        </Reveal>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {skillCategories.map((group, index) => {
            const Icon = categoryIcons[group.id] || Code;
            return (
              <Reveal key={group.id} delay={index * 70}>
                <div className="group flex h-full flex-col rounded-2xl border border-white/10 bg-[#0d1018]/90 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-blue-500/35 hover:bg-[#111521]">
                  <div className="mb-5 flex items-center gap-3">
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-xl border bg-gradient-to-br ${group.accent}`}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h3 className="font-display text-lg font-semibold text-white">
                      {group.category}
                    </h3>
                  </div>

                  <div className="flex flex-wrap gap-2.5">
                    {group.items.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-sm font-medium text-slate-200 transition-colors duration-200 group-hover:border-white/15 hover:border-blue-400/40 hover:bg-blue-500/10 hover:text-white"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
