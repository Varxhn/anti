import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  FolderGit2,
  Layers,
  X,
} from 'lucide-react';
import { GithubIcon } from './BrandIcons';
import { projectsData as defaultProjectsData } from '../data/portfolioData';
import Reveal from './Reveal';
import SectionHeading from './SectionHeading';

export default function Projects({ projectsData = defaultProjectsData }) {
  const [selectedProject, setSelectedProject] = useState(null);

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') setSelectedProject(null);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, []);

  return (
    <section id="projects" className="relative py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Projects"
            title="Featured Engineering Projects"
            subtitle="Editable project showcases highlighting problem-solving across data systems, web security awareness, and AI automation."
          />
        </Reveal>

        <div className="grid gap-7 lg:grid-cols-3">
          {projectsData.map((project, index) => (
            <Reveal key={project.id} delay={index * 90} className="flex">
              <article className="group flex w-full flex-col justify-between rounded-2xl border border-white/10 bg-[#0d1018]/90 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-blue-500/35 hover:bg-[#111521] hover:shadow-2xl hover:shadow-blue-950/20">
                <div>
                  <div className="mb-4 flex items-center justify-between gap-2">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-500/25 bg-gradient-to-br from-blue-500/15 to-purple-500/15 text-blue-300">
                      <FolderGit2 className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-500/25 bg-purple-500/10 px-2.5 py-1 text-[11px] font-medium text-purple-200">
                      <Layers className="h-3 w-3" aria-hidden="true" />
                      <span>Editable Placeholder</span>
                    </span>
                  </div>

                  <p className="text-xs font-medium text-blue-300/90">
                    {project.category}
                  </p>
                  <h3 className="mt-1.5 font-display text-xl font-bold leading-snug text-white group-hover:text-blue-100">
                    {project.title}
                  </h3>

                  <p className="mt-3 text-sm leading-relaxed text-slate-400">
                    {project.description}
                  </p>

                  {/* Key features */}
                  <div className="mt-5">
                    <h4 className="text-xs font-semibold tracking-wider text-slate-300 uppercase">
                      Key Features
                    </h4>
                    <ul className="mt-2.5 space-y-2">
                      {project.features.map((feature) => (
                        <li
                          key={feature}
                          className="flex items-start gap-2 text-xs leading-relaxed text-slate-400"
                        >
                          <CheckCircle2
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-400"
                            aria-hidden="true"
                          />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Technologies used */}
                  <div className="mt-5 flex flex-wrap gap-2">
                    {project.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[11px] text-slate-300"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="mt-6 flex items-center gap-3 border-t border-white/10 pt-5">
                  {project.githubUrl ? (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2.5 text-xs font-semibold text-slate-200 transition-colors hover:border-white/30 hover:bg-white/[0.08] hover:text-white"
                    >
                      <GithubIcon className="h-3.5 w-3.5" />
                      <span>GitHub</span>
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedProject({ project, action: 'GitHub Repository' })
                      }
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2.5 text-xs font-semibold text-slate-200 transition-colors hover:border-blue-400/40 hover:bg-white/[0.08] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                    >
                      <GithubIcon className="h-3.5 w-3.5" />
                      <span>GitHub</span>
                    </button>
                  )}

                  {project.demoUrl ? (
                    <a
                      href={project.demoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600/80 to-purple-600/80 px-3.5 py-2.5 text-xs font-semibold text-white transition-all hover:from-blue-500 hover:to-purple-500"
                    >
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Live Demo</span>
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedProject({ project, action: 'Live Demo' })
                      }
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600/80 to-purple-600/80 px-3.5 py-2.5 text-xs font-semibold text-white transition-all hover:from-blue-500 hover:to-purple-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                    >
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Live Demo</span>
                    </button>
                  )}
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>

      {/* Placeholder Link Preview Modal */}
      {selectedProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setSelectedProject(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-white/15 bg-[#0d1018] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="inline-block rounded-full border border-blue-500/30 bg-blue-500/10 px-2.5 py-0.5 text-[11px] font-medium text-blue-300">
                  {selectedProject.action} • Placeholder Link
                </span>
                <h3
                  id="project-modal-title"
                  className="mt-2 font-display text-lg font-bold text-white"
                >
                  {selectedProject.project.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="Close modal"
                className="rounded-lg border border-white/10 p-1.5 text-slate-400 hover:bg-white/10 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              {selectedProject.project.description}
            </p>

            <div className="mt-4 rounded-xl border border-dashed border-white/15 bg-white/[0.03] p-4 text-xs leading-relaxed text-slate-400">
              To activate the direct{' '}
              <span className="font-semibold text-slate-200">
                {selectedProject.action}
              </span>{' '}
              button for this project, add its URL to{' '}
              <code className="text-blue-300">githubUrl</code> or{' '}
              <code className="text-blue-300">demoUrl</code> inside{' '}
              <code className="text-slate-200">src/data/portfolioData.js</code>.
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                className="rounded-xl bg-white/10 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
