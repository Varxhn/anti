import { Award, BookOpen, Calendar, ExternalLink, Trophy } from 'lucide-react';
import { certificationsData as defaultCertificationsData } from '../data/portfolioData';
import Reveal from './Reveal';
import SectionHeading from './SectionHeading';

const badgeMeta = {
  Certification: {
    icon: Award,
    style: 'border-blue-500/25 bg-blue-500/10 text-blue-300',
  },
  'Conference Paper Publication': {
    icon: BookOpen,
    style: 'border-purple-500/25 bg-purple-500/10 text-purple-300',
  },
  'Technical Achievement': {
    icon: Trophy,
    style: 'border-indigo-500/25 bg-indigo-500/10 text-indigo-300',
  },
};

export default function Certifications({
  certificationsData = defaultCertificationsData,
}) {
  return (
    <section id="certifications" className="relative py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Certifications & Achievements"
            title="Credentials, Publications & Milestones"
            subtitle="Editable placeholders for verified certifications, conference paper publications, and technical recognitions."
          />
        </Reveal>

        <div className="grid gap-6 md:grid-cols-2">
          {certificationsData.map((item, index) => {
            const meta = badgeMeta[item.type] || badgeMeta.Certification;
            const Icon = meta.icon;

            return (
              <Reveal key={item.id} delay={index * 80} className="flex">
                <article className="flex w-full flex-col justify-between rounded-2xl border border-white/10 bg-[#0d1018]/90 p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-purple-500/35 hover:bg-[#111521]">
                  <div>
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${meta.style}`}
                      >
                        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{item.type}</span>
                      </span>

                      <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                        <Calendar className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                        <span>{item.date}</span>
                      </span>
                    </div>

                    <h3 className="font-display text-lg font-bold text-white sm:text-xl">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-sm font-medium text-blue-300/90">
                      {item.issuer}
                    </p>

                    <p className="mt-3 text-sm leading-relaxed text-slate-400">
                      {item.description}
                    </p>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4 text-xs">
                    <span className="font-mono text-slate-400">
                      {item.credentialInfo}
                    </span>

                    {item.credentialUrl ? (
                      <a
                        href={item.credentialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-blue-300 hover:text-blue-200"
                      >
                        <span>Verify</span>
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    ) : (
                      <span className="rounded-md border border-dashed border-white/15 px-2 py-0.5 text-[11px] text-slate-400">
                        Editable Placeholder
                      </span>
                    )}
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
