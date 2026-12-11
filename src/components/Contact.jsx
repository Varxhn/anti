import { useState } from 'react';
import emailjs from '@emailjs/browser';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  Mail,
  Send,
  X,
} from 'lucide-react';
import { GithubIcon, LinkedinIcon } from './BrandIcons';
import { personalInfo as defaultPersonalInfo } from '../data/portfolioData';
import Reveal from './Reveal';
import SectionHeading from './SectionHeading';

const initialForm = {
  name: '',
  email: '',
  subject: '',
  message: '',
};

const ENV_EMAILJS = {
  serviceId: import.meta.env.VITE_EMAILJS_SERVICE_ID?.trim() || '',
  templateId: import.meta.env.VITE_EMAILJS_TEMPLATE_ID?.trim() || '',
  publicKey: import.meta.env.VITE_EMAILJS_PUBLIC_KEY?.trim() || '',
};

function isConfiguredValue(value) {
  return Boolean(
    value && !value.startsWith('your_') && !value.includes('YOUR_')
  );
}

export default function Contact({ personalInfo = defaultPersonalInfo }) {
  const [formData, setFormData] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [isSending, setIsSending] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null);
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(personalInfo.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const validate = () => {
    const nextErrors = {};
    if (!formData.name.trim()) {
      nextErrors.name = 'Full name is required.';
    } else if (formData.name.trim().length < 2) {
      nextErrors.name = 'Please enter at least 2 characters.';
    }

    if (!formData.email.trim()) {
      nextErrors.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    if (!formData.subject.trim()) {
      nextErrors.subject = 'Subject is required.';
    } else if (formData.subject.trim().length < 3) {
      nextErrors.subject = 'Please enter a subject (at least 3 characters).';
    }

    if (!formData.message.trim()) {
      nextErrors.message = 'Message is required.';
    } else if (formData.message.trim().length < 10) {
      nextErrors.message = 'Please enter a message (at least 10 characters).';
    }

    return nextErrors;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
    if (submitStatus) setSubmitStatus(null);
  };

  const sendWithEmailJs = async (config, payload) => {
    await emailjs.send(
      config.serviceId,
      config.templateId,
      {
        from_name: payload.name,
        from_email: payload.email,
        reply_to: payload.email,
        subject: payload.subject,
        message: payload.message,
        to_name: personalInfo.name,
        to_email: config.recipientEmail || personalInfo.email,
      },
      { publicKey: config.publicKey }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = validate();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setSubmitStatus(null);
      return;
    }

    const payload = {
      name: formData.name.trim(),
      email: formData.email.trim(),
      subject: formData.subject.trim(),
      message: formData.message.trim(),
    };

    setIsSending(true);
    setSubmitStatus(null);

    const envReady =
      isConfiguredValue(ENV_EMAILJS.serviceId) &&
      isConfiguredValue(ENV_EMAILJS.templateId) &&
      isConfiguredValue(ENV_EMAILJS.publicKey);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const contentType = response.headers.get('content-type') || '';
      const isJsonResponse = contentType.includes('application/json');
      const data = isJsonResponse ? await response.json().catch(() => ({})) : {};

      // Static hosting mode (e.g., GitHub Pages where /api/contact returns 404/405 HTML)
      if (!isJsonResponse || response.status === 404 || response.status === 405) {
        if (envReady) {
          await sendWithEmailJs(
            { ...ENV_EMAILJS, recipientEmail: personalInfo.email },
            payload
          );
          setSubmitStatus({
            type: 'success',
            title: 'Message sent successfully!',
            detail: `Thank you for reaching out. Your message has been delivered to ${personalInfo.email}.`,
          });
          setFormData(initialForm);
          setErrors({});
          return;
        }
        setSubmitStatus({
          type: 'error',
          title: 'Email service not configured yet',
          detail: `Static hosting requires EmailJS repository secrets (VITE_EMAILJS_SERVICE_ID, VITE_EMAILJS_TEMPLATE_ID, VITE_EMAILJS_PUBLIC_KEY). You can also email ${personalInfo.email} directly.`,
        });
        return;
      }

      if (response.ok && data.delivered) {
        setSubmitStatus({
          type: 'success',
          title: 'Message sent successfully!',
          detail: `Thank you for reaching out. Your message has been delivered to ${
            data.recipientEmail || personalInfo.email
          }.`,
        });
        setFormData(initialForm);
        setErrors({});
        return;
      }

      if (response.ok && data.provider === 'emailjs' && data.emailjsConfig) {
        try {
          await sendWithEmailJs(
            {
              ...data.emailjsConfig,
              recipientEmail: data.recipientEmail || personalInfo.email,
            },
            payload
          );
          await fetch(`/api/contact/${data.id}/delivery`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              deliveryToken: data.deliveryToken,
              status: 'sent',
            }),
          }).catch(() => {});

          setSubmitStatus({
            type: 'success',
            title: 'Message sent successfully!',
            detail: `Thank you for reaching out. Your message has been delivered to ${
              data.recipientEmail || personalInfo.email
            }.`,
          });
          setFormData(initialForm);
          setErrors({});
        } catch (ejsErr) {
          const detail =
            ejsErr?.text || ejsErr?.message || 'EmailJS delivery failed.';
          await fetch(`/api/contact/${data.id}/delivery`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              deliveryToken: data.deliveryToken,
              status: 'failed',
              errorDetail: detail,
            }),
          }).catch(() => {});

          setSubmitStatus({
            type: 'error',
            title: 'Failed to send message',
            detail: `${detail} Your inquiry was saved in the Admin Inbox.`,
          });
        }
        return;
      }

      if (data.provider === 'none' && envReady) {
        await sendWithEmailJs(
          { ...ENV_EMAILJS, recipientEmail: personalInfo.email },
          payload
        );
        setSubmitStatus({
          type: 'success',
          title: 'Message sent successfully!',
          detail: `Thank you for reaching out. Your message has been delivered to ${personalInfo.email}.`,
        });
        setFormData(initialForm);
        setErrors({});
        return;
      }

      setSubmitStatus({
        type: 'error',
        title:
          data.provider === 'none'
            ? 'Email service not configured yet'
            : 'Failed to send message',
        detail:
          data.error ||
          `Unable to send email. Please configure EmailJS or Gmail SMTP in /admin, or email ${personalInfo.email} directly.`,
      });
    } catch (error) {
      if (envReady) {
        try {
          await sendWithEmailJs(
            { ...ENV_EMAILJS, recipientEmail: personalInfo.email },
            payload
          );
          setSubmitStatus({
            type: 'success',
            title: 'Message sent successfully!',
            detail: `Thank you for reaching out. Your message has been delivered to ${personalInfo.email}.`,
          });
          setFormData(initialForm);
          setErrors({});
          return;
        } catch (ejsErr) {
          setSubmitStatus({
            type: 'error',
            title: 'Failed to send message',
            detail:
              ejsErr?.text ||
              ejsErr?.message ||
              `Unable to send via EmailJS. Please email ${personalInfo.email} directly.`,
          });
          return;
        }
      }

      setSubmitStatus({
        type: 'error',
        title: 'Failed to send message',
        detail:
          error?.message ||
          `Unable to reach the email service. Please email ${personalInfo.email} directly.`,
      });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <section id="contact" className="relative py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Contact"
            title="Let's Connect"
            subtitle="Open to software engineering internships, collaborative projects, and technical networking."
          />
        </Reveal>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Contact Details */}
          <Reveal className="lg:col-span-5" delay={60}>
            <div className="flex h-full flex-col justify-between rounded-2xl border border-white/10 bg-[#0d1018]/90 p-6 sm:p-8">
              <div>
                <h3 className="font-display text-xl font-bold text-white">
                  Direct Channels
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  Reach out directly via email or connect using the channels
                  below. Update your LinkedIn and GitHub URLs in{' '}
                  <code className="text-slate-200">src/data/portfolioData.js</code>{' '}
                  or via the Admin Console.
                </p>

                <div className="mt-6 space-y-4">
                  {/* Email card with clickable mailto */}
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-4 transition-colors hover:border-blue-500/30">
                    <a
                      href={`mailto:${personalInfo.email}`}
                      className="flex min-w-0 items-center gap-3.5 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-blue-500/25 bg-blue-500/10 text-blue-300">
                        <Mail className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-slate-400">Email</p>
                        <p className="truncate text-sm font-medium text-white hover:text-blue-300">
                          {personalInfo.email}
                        </p>
                      </div>
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      aria-label="Copy email address"
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                          <span className="text-emerald-300">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* LinkedIn */}
                  <a
                    href={personalInfo.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3.5 rounded-xl border border-white/10 bg-white/[0.03] p-4 transition-colors hover:border-blue-500/30 hover:bg-white/[0.05]"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-blue-500/25 bg-blue-500/10 text-blue-300">
                      <LinkedinIcon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-slate-400">LinkedIn</p>
                      <p className="truncate text-sm font-medium text-white">
                        {personalInfo.linkedinLabel}
                      </p>
                    </div>
                  </a>

                  {/* GitHub */}
                  <a
                    href={personalInfo.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3.5 rounded-xl border border-white/10 bg-white/[0.03] p-4 transition-colors hover:border-purple-500/30 hover:bg-white/[0.05]"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-purple-500/25 bg-purple-500/10 text-purple-300">
                      <GithubIcon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-slate-400">GitHub</p>
                      <p className="truncate text-sm font-medium text-white">
                        {personalInfo.githubLabel}
                      </p>
                    </div>
                  </a>
                </div>
              </div>

              <div className="mt-6 rounded-xl border border-white/10 bg-gradient-to-r from-blue-500/10 to-purple-500/10 p-4 text-xs leading-relaxed text-slate-300">
                {personalInfo.name} • B.Tech CSBS at Thiagarajar College of
                Engineering (Graduation: 2028).
              </div>
            </div>
          </Reveal>

          {/* Contact Form */}
          <Reveal className="lg:col-span-7" delay={120}>
            <form
              onSubmit={handleSubmit}
              noValidate
              className={`rounded-2xl border border-white/10 bg-[#0d1018]/90 p-6 sm:p-8 transition-all duration-300 ${
                isSending ? 'border-blue-500/40 shadow-lg shadow-blue-950/30' : ''
              }`}
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="mb-2 block text-xs font-semibold tracking-wider text-slate-300 uppercase"
                  >
                    Full Name <span className="text-rose-400">*</span>
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    required
                    disabled={isSending}
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Your full name"
                    aria-invalid={Boolean(errors.name)}
                    className="w-full rounded-xl border border-white/10 bg-[#06070a]/80 px-4 py-3 text-sm text-white placeholder-slate-500 transition-colors focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
                  />
                  {errors.name && (
                    <p className="mt-1.5 text-xs text-rose-400">{errors.name}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="mb-2 block text-xs font-semibold tracking-wider text-slate-300 uppercase"
                  >
                    Email Address <span className="text-rose-400">*</span>
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    disabled={isSending}
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    aria-invalid={Boolean(errors.email)}
                    className="w-full rounded-xl border border-white/10 bg-[#06070a]/80 px-4 py-3 text-sm text-white placeholder-slate-500 transition-colors focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
                  />
                  {errors.email && (
                    <p className="mt-1.5 text-xs text-rose-400">{errors.email}</p>
                  )}
                </div>
              </div>

              <div className="mt-5">
                <label
                  htmlFor="contact-subject"
                  className="mb-2 block text-xs font-semibold tracking-wider text-slate-300 uppercase"
                >
                  Subject <span className="text-rose-400">*</span>
                </label>
                <input
                  id="contact-subject"
                  name="subject"
                  type="text"
                  required
                  disabled={isSending}
                  value={formData.subject}
                  onChange={handleChange}
                  placeholder="Internship opportunity / Project collaboration"
                  aria-invalid={Boolean(errors.subject)}
                  className="w-full rounded-xl border border-white/10 bg-[#06070a]/80 px-4 py-3 text-sm text-white placeholder-slate-500 transition-colors focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
                />
                {errors.subject && (
                  <p className="mt-1.5 text-xs text-rose-400">{errors.subject}</p>
                )}
              </div>

              <div className="mt-5">
                <label
                  htmlFor="contact-message"
                  className="mb-2 block text-xs font-semibold tracking-wider text-slate-300 uppercase"
                >
                  Message <span className="text-rose-400">*</span>
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={4}
                  required
                  disabled={isSending}
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Write your message here..."
                  aria-invalid={Boolean(errors.message)}
                  className="w-full resize-y rounded-xl border border-white/10 bg-[#06070a]/80 px-4 py-3 text-sm text-white placeholder-slate-500 transition-colors focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
                />
                {errors.message && (
                  <p className="mt-1.5 text-xs text-rose-400">{errors.message}</p>
                )}
              </div>

              {submitStatus && (
                <div
                  role={submitStatus.type === 'error' ? 'alert' : 'status'}
                  className={`animate-form-toast mt-5 flex items-start justify-between gap-3 rounded-xl border p-4 text-sm ${
                    submitStatus.type === 'success'
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-100'
                      : 'border-rose-500/30 bg-rose-500/10 text-rose-100'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {submitStatus.type === 'success' ? (
                      <CheckCircle2
                        className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400"
                        aria-hidden="true"
                      />
                    ) : (
                      <AlertCircle
                        className="mt-0.5 h-5 w-5 shrink-0 text-rose-400"
                        aria-hidden="true"
                      />
                    )}
                    <div>
                      <p className="font-semibold">{submitStatus.title}</p>
                      <p className="mt-1 text-xs leading-relaxed opacity-90">
                        {submitStatus.detail}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSubmitStatus(null)}
                    aria-label="Dismiss notification"
                    className="rounded-lg p-1 opacity-75 transition-opacity hover:bg-white/10 hover:opacity-100"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              )}

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                <button
                  type="submit"
                  disabled={isSending}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-950/40 transition-all duration-200 hover:-translate-y-0.5 hover:from-blue-500 hover:to-purple-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0"
                >
                  {isSending ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" aria-hidden="true" />
                      <span>Send Message</span>
                    </>
                  )}
                </button>

                <span className="text-xs text-slate-500">
                  Delivered directly to{' '}
                  <a
                    href={`mailto:${personalInfo.email}`}
                    className="text-slate-300 underline decoration-white/20 underline-offset-2 hover:text-blue-300"
                  >
                    {personalInfo.email}
                  </a>
                </span>
              </div>
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
