import { useState } from 'react';
import {
  ArrowRight,
  Code2,
  Download,
  Mail,
  Sparkles,
  User,
} from 'lucide-react';
import { GithubIcon, LinkedinIcon } from './BrandIcons';
import { personalInfo as defaultPersonalInfo } from '../data/portfolioData';
import { resolveAssetUrl } from '../utils/assetUrl';

export default function Hero({ personalInfo = defaultPersonalInfo }) {
  const [imgError, setImgError] = useState(false);
  const profileImgSrc = resolveAssetUrl(personalInfo.profileImageUrl);
  const resumeHref = resolveAssetUrl(personalInfo.resumeUrl);
  const showCustomImage = Boolean(profileImgSrc) && !imgError;

  return (
    <section
      id="top"
      className="relative overflow-hidden pt-28 pb-20 sm:pt-36 sm:pb-28"
    >
      {/* Subtle blue & purple background ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/4 h-96 w-96 -translate-x-1/2 rounded-full bg-blue-600/15 blur-[130px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-20 right-1/5 h-96 w-96 rounded-full bg-purple-600/15 blur-[140px]"
      />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Content */}
          <div className="lg:col-span-7">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-slate-300 backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5 text-blue-400" aria-hidden="true" />
              <span>{personalInfo.availabilityBadge}</span>
            </div>

            <h1 className="font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
              <span className="block text-slate-300 text-lg font-medium tracking-normal mb-2 sm:text-xl">
                Hello, I&apos;m
              </span>
              <span className="bg-gradient-to-r from-white via-blue-100 to-purple-200 bg-clip-text text-transparent">
                {personalInfo.name}
              </span>
            </h1>

            <p className="mt-4 font-display text-lg font-semibold text-blue-300/95 sm:text-xl">
              {personalInfo.title}
            </p>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-400 sm:text-lg">
              {personalInfo.heroIntro}
            </p>

            {/* Primary CTA Buttons */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href={resumeHref}
                download={personalInfo.resumeDownloadName}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-950/50 transition-all duration-200 hover:-translate-y-0.5 hover:from-blue-500 hover:to-purple-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Download Resume</span>
              </a>

              <a
                href="#contact"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-6 py-3 text-sm font-semibold text-slate-100 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-400/40 hover:bg-white/[0.08] focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
              >
                <span>Contact Me</span>
                <ArrowRight className="h-4 w-4 text-blue-400" aria-hidden="true" />
              </a>
            </div>

            {/* Social Links */}
            <div className="mt-8 flex items-center gap-3">
              <span className="text-xs font-medium tracking-wider text-slate-500 uppercase">
                Connect
              </span>
              <span className="h-px w-6 bg-white/10" aria-hidden="true" />
              <a
                href={personalInfo.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub Profile"
                title={`GitHub (${personalInfo.githubLabel})`}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-slate-300 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-400/40 hover:bg-blue-500/10 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
              >
                <GithubIcon className="h-4 w-4" />
              </a>
              <a
                href={personalInfo.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn Profile"
                title={`LinkedIn (${personalInfo.linkedinLabel})`}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-slate-300 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-400/40 hover:bg-blue-500/10 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
              >
                <LinkedinIcon className="h-4 w-4" />
              </a>
              <a
                href={`mailto:${personalInfo.email}`}
                aria-label="Send Email"
                title={`Email (${personalInfo.email})`}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-slate-300 transition-all duration-200 hover:-translate-y-0.5 hover:border-purple-400/40 hover:bg-purple-500/10 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Right Profile Image Placeholder Card */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <div className="relative w-full max-w-sm">
              <div
                aria-hidden="true"
                className="absolute -inset-0.5 rounded-3xl bg-gradient-to-br from-blue-500/40 via-purple-500/30 to-transparent opacity-70 blur-sm"
              />
              <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#0d1018] p-6 shadow-2xl">
                <div className="relative aspect-[4/4.3] w-full overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-[#131826] to-[#090b11] flex flex-col items-center justify-center">
                  {showCustomImage ? (
                    <img
                      src={profileImgSrc}
                      alt={`${personalInfo.name} profile`}
                      onError={() => setImgError(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <>
                      {/* Decorative corner grid & glow */}
                      <div className="bg-grid-pattern absolute inset-0 opacity-40" />
                      <div className="relative z-10 flex flex-col items-center px-6 text-center">
                        <div className="mb-4 flex h-28 w-28 items-center justify-center rounded-full border border-blue-400/30 bg-gradient-to-br from-blue-500/20 to-purple-500/20 shadow-inner">
                          <User
                            className="h-12 w-12 text-blue-300"
                            aria-hidden="true"
                          />
                        </div>
                        <span className="font-mono text-xs font-medium tracking-wider text-blue-300 uppercase">
                          Profile Image Placeholder
                        </span>
                        <p className="mt-2 text-xs leading-relaxed text-slate-400">
                          Add <code className="text-slate-200">public/profile.jpg</code>{' '}
                          and update <code className="text-slate-200">portfolioData.js</code>
                        </p>
                      </div>
                    </>
                  )}
                </div>

                {/* Compact developer status footer inside profile card */}
                <div className="mt-4 flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.03] px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <Code2 className="h-4 w-4 text-purple-400" aria-hidden="true" />
                    <div className="text-xs">
                      <p className="font-medium text-slate-200">B.Tech CSBS &apos;28</p>
                      <p className="text-slate-400">Thiagarajar College of Engg.</p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    Portfolio
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
