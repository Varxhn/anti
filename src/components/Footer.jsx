import { ArrowUp, Lock, Mail } from 'lucide-react';
import { GithubIcon, LinkedinIcon } from './BrandIcons';
import {
  navigationLinks,
  personalInfo as defaultPersonalInfo,
} from '../data/portfolioData';
import { resolveAssetUrl } from '../utils/assetUrl';

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer({
  personalInfo = defaultPersonalInfo,
  onNavigateAdmin,
}) {
  const handleAdminClick = (e) => {
    if (onNavigateAdmin) {
      e.preventDefault();
      onNavigateAdmin();
    }
  };

  return (
    <footer className="border-t border-white/10 bg-[#050609]">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div>
            <p className="font-display text-base font-bold text-white">
              {personalInfo.name}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              {personalInfo.title}
            </p>
          </div>

          <nav aria-label="Footer Navigation" className="flex flex-wrap gap-x-5 gap-y-2">
            {navigationLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-xs font-medium text-slate-400 transition-colors hover:text-white"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            <a
              href={personalInfo.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-slate-400 transition-colors hover:border-blue-400/40 hover:text-white"
            >
              <GithubIcon className="h-4 w-4" />
            </a>
            <a
              href={personalInfo.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-slate-400 transition-colors hover:border-blue-400/40 hover:text-white"
            >
              <LinkedinIcon className="h-4 w-4" />
            </a>
            <a
              href={`mailto:${personalInfo.email}`}
              aria-label="Email"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-slate-400 transition-colors hover:border-purple-400/40 hover:text-white"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href="#top"
              aria-label="Back to top"
              className="ml-1 flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.05] text-slate-300 transition-colors hover:border-blue-400/40 hover:text-white"
            >
              <ArrowUp className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-2 border-t border-white/5 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>
            &copy; {CURRENT_YEAR} {personalInfo.name}. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <a
              href={resolveAssetUrl('/admin')}
              onClick={handleAdminClick}
              className="inline-flex items-center gap-1.5 text-slate-500 transition-colors hover:text-blue-300"
            >
              <Lock className="h-3 w-3" aria-hidden="true" />
              <span>Admin</span>
            </a>
            <span>•</span>
            <p>Built with React, Vite &amp; Tailwind CSS.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
