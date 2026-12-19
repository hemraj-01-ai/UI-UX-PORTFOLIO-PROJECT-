import { useState, type FormEvent } from 'react';
import { ArrowUpRight, Mail, Phone } from 'lucide-react';
import {
  PROFILE,
  ROLE_OPTIONS,
  STANDOUT_ASPECTS,
  type FeedbackEntry,
} from '../data/portfolioData';
import {
  createFeedbackEntry,
  formatShortDate,
  validateSubmission,
} from '../utils/portfolioLogic';

interface ContactSectionProps {
  entries: FeedbackEntry[];
  onAddEntry: (entry: FeedbackEntry) => void;
  onCopyEmail: () => void;
  copiedEmail: boolean;
}

export function ContactSection({
  entries,
  onAddEntry,
  onCopyEmail,
  copiedEmail,
}: ContactSectionProps) {
  const [mode, setMode] = useState<'contact' | 'feedback'>('contact');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState(ROLE_OPTIONS[0]);
  const [aspects, setAspects] = useState<string[]>([STANDOUT_ASPECTS[0]]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const toggleAspect = (label: string) => {
    setAspects((prev) =>
      prev.includes(label) ? prev.filter((item) => item !== label) : [...prev, label]
    );
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    const validation = validateSubmission({
      mode,
      name,
      email,
      role,
      aspects,
      message,
    });

    if (!validation.ok) {
      setError(validation.error);
      return;
    }

    const entry = createFeedbackEntry({
      mode,
      name,
      email,
      role,
      aspects,
      message,
    });
    onAddEntry(entry);

    setName('');
    setEmail('');
    setMessage('');
    setSuccessMsg(
      mode === 'feedback'
        ? 'Thank you — your feedback is saved and published below.'
        : 'Thank you — your inquiry has been recorded locally in this dossier.'
    );
  };

  const publishedReviews = entries.filter((entry) => entry.mode === 'feedback');
  const inquiriesCount = entries.filter((entry) => entry.mode === 'contact').length;

  return (
    <section
      id="contact"
      className="editorial-reveal mx-auto max-w-[1160px] px-6 py-24"
    >
      <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
        <div>
          <span className="mb-2 block text-xs font-medium tracking-wide text-[var(--accent)]">
            08. Connect &amp; Review
          </span>
          <h2 className="font-serif-display text-[clamp(2rem,4vw,3.25rem)] leading-[1.06] font-normal tracking-tight text-[var(--ink)] text-balance">
            Contact &amp; Feedback
          </h2>
        </div>
        <p className="max-w-md text-sm leading-relaxed text-[var(--muted)]">
          Connect directly with {PROFILE.fullName} via LinkedIn, GitHub, email,
          or phone — or leave judge feedback saved directly in your browser.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-stretch">
        <div
          className="spotlight-card stagger-item flex flex-col justify-between rounded-2xl border border-[var(--faint)] p-8"
          style={{ backgroundColor: 'var(--surface)' }}
        >
          <div>
            {/* Compact Portrait + Identity Lockup */}
            <div className="flex items-center gap-4">
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border border-[var(--faint)]">
                <img
                  src={PROFILE.portraitSrc}
                  alt={PROFILE.fullName}
                  referrerPolicy="no-referrer"
                  className="absolute max-w-none select-none"
                  style={{
                    width: '280%',
                    height: 'auto',
                    left: '-157%',
                    top: '-24.5%',
                  }}
                />
              </div>
              <div>
                <h3 className="font-serif-display text-2xl font-normal text-[var(--ink)]">
                  {PROFILE.fullName}
                </h3>
                <p className="text-xs text-[var(--accent)]">
                  {PROFILE.branch} · MIT AOE
                </p>
              </div>
            </div>

            <p className="mt-5 text-sm leading-relaxed text-[var(--muted)]">
              Open to internship interviews, faculty and competition judge
              critiques, research collaborations, and hackathon teams.
            </p>

            <dl className="mt-7 space-y-4 border-t border-[var(--faint)] pt-6 text-sm">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <dt className="text-[var(--muted)]">Phone</dt>
                <dd>
                  <a
                    href={PROFILE.phoneHref}
                    className="font-mono-tabular font-medium text-[var(--ink)] transition-colors hover:text-[var(--accent)]"
                  >
                    {PROFILE.phoneDisplay}
                  </a>
                </dd>
              </div>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <dt className="text-[var(--muted)]">Email</dt>
                <dd>
                  <a
                    href={PROFILE.emailHref}
                    className="font-medium text-[var(--ink)] transition-colors hover:text-[var(--accent)]"
                  >
                    {PROFILE.email}
                  </a>
                </dd>
              </div>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <dt className="text-[var(--muted)]">GitHub</dt>
                <dd>
                  <a
                    href={PROFILE.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-[var(--accent)] underline-offset-4 hover:underline"
                  >
                    {PROFILE.githubLabel}
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </dd>
              </div>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <dt className="text-[var(--muted)]">LinkedIn</dt>
                <dd>
                  <a
                    href={PROFILE.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-[var(--accent)] underline-offset-4 hover:underline"
                  >
                    {PROFILE.linkedinLabel}
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </dd>
              </div>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <dt className="text-[var(--muted)]">College</dt>
                <dd className="font-medium text-[var(--ink)] text-right">
                  {PROFILE.college}
                </dd>
              </div>
            </dl>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-[var(--faint)] pt-6">
            <a
              href={PROFILE.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg px-4 py-2 text-xs font-medium transition-transform duration-150 hover:-translate-y-0.5"
              style={{
                backgroundColor: 'var(--btn-primary-bg)',
                color: 'var(--btn-primary-ink)',
              }}
            >
              Let&apos;s Connect
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
            <a
              href={PROFILE.emailHref}
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-[var(--faint)] px-3.5 py-2 text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <Mail className="h-3.5 w-3.5" />
              Email
            </a>
            <a
              href={PROFILE.phoneHref}
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-[var(--faint)] px-3.5 py-2 text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <Phone className="h-3.5 w-3.5" />
              Call
            </a>
            <button
              type="button"
              onClick={onCopyEmail}
              className="whitespace-nowrap shrink-0 rounded-lg border border-[var(--faint)] px-3.5 py-2 text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              {copiedEmail ? 'Email copied' : 'Copy email'}
            </button>
            {inquiriesCount > 0 && (
              <span className="text-xs text-[var(--muted)] tabular-nums">
                {inquiriesCount} saved {inquiriesCount === 1 ? 'inquiry' : 'inquiries'}
              </span>
            )}
          </div>
        </div>

        <div
          className="spotlight-card stagger-item rounded-2xl border border-[var(--faint)] p-8"
          style={{ backgroundColor: 'var(--surface)' }}
        >
          <div
            className="mb-6 inline-flex rounded-lg bg-[var(--surface-2)] p-1"
            role="tablist"
            aria-label="Message type"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'contact'}
              onClick={() => {
                setMode('contact');
                setError(null);
                setSuccessMsg(null);
              }}
              className={`whitespace-nowrap shrink-0 rounded-md px-4 py-1.5 text-xs font-medium transition-colors ${
                mode === 'contact'
                  ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-ink)]'
                  : 'text-[var(--muted)] hover:text-[var(--ink)]'
              }`}
            >
              Collaborate / Hire
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'feedback'}
              onClick={() => {
                setMode('feedback');
                setError(null);
                setSuccessMsg(null);
              }}
              className={`whitespace-nowrap shrink-0 rounded-md px-4 py-1.5 text-xs font-medium transition-colors ${
                mode === 'feedback'
                  ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-ink)]'
                  : 'text-[var(--muted)] hover:text-[var(--ink)]'
              }`}
            >
              Leave Feedback
            </button>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="contact-name"
                className="block text-xs font-medium text-[var(--muted)]"
              >
                Your name
              </label>
              <input
                id="contact-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Prof. Sharma"
                required
                className="w-full rounded-lg border border-[var(--faint)] bg-[var(--surface-2)] px-3.5 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--muted)]/60 outline-none transition-colors focus:border-[var(--accent)]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="contact-email"
                className="block text-xs font-medium text-[var(--muted)]"
              >
                {mode === 'feedback' ? 'Your email (optional)' : 'Your email'}
              </label>
              <input
                id="contact-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@organization.com"
                required={mode === 'contact'}
                className="w-full rounded-lg border border-[var(--faint)] bg-[var(--surface-2)] px-3.5 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--muted)]/60 outline-none transition-colors focus:border-[var(--accent)]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="contact-role"
                className="block text-xs font-medium text-[var(--muted)]"
              >
                Role
              </label>
              <select
                id="contact-role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full rounded-lg border border-[var(--faint)] bg-[var(--surface-2)] px-3.5 py-2.5 text-sm text-[var(--ink)] outline-none transition-colors focus:border-[var(--accent)]"
              >
                {ROLE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            {mode === 'feedback' && (
              <div className="space-y-2">
                <span className="block text-xs font-medium text-[var(--muted)]">
                  Standout aspects
                </span>
                <div className="flex flex-wrap gap-2">
                  {STANDOUT_ASPECTS.map((aspect) => {
                    const selected = aspects.includes(aspect);
                    return (
                      <button
                        key={aspect}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => toggleAspect(aspect)}
                        className={`whitespace-nowrap shrink-0 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                          selected
                            ? 'border-[var(--accent)] text-[var(--ink)]'
                            : 'border-[var(--faint)] text-[var(--muted)] hover:text-[var(--ink)]'
                        }`}
                        style={{
                          backgroundColor: selected
                            ? 'var(--accent-soft)'
                            : 'var(--surface-2)',
                        }}
                      >
                        {aspect}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label
                htmlFor="contact-message"
                className="block text-xs font-medium text-[var(--muted)]"
              >
                {mode === 'feedback' ? 'Feedback and suggestions' : 'Message'}
              </label>
              <textarea
                id="contact-message"
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={
                  mode === 'feedback'
                    ? 'What stood out or could be improved in this portfolio?'
                    : 'Share details about the role, project, or collaboration...'
                }
                required
                className="w-full resize-none rounded-lg border border-[var(--faint)] bg-[var(--surface-2)] px-3.5 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--muted)]/60 outline-none transition-colors focus:border-[var(--accent)]"
              />
            </div>

            <button
              type="submit"
              className="w-full whitespace-nowrap rounded-lg px-5 py-3 text-sm font-medium transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
              style={{
                backgroundColor: 'var(--btn-primary-bg)',
                color: 'var(--btn-primary-ink)',
              }}
            >
              {mode === 'feedback' ? 'Publish feedback' : 'Send message'}
            </button>

            {error && (
              <p
                role="alert"
                className="text-xs font-medium text-rose-500 dark:text-rose-300"
              >
                {error}
              </p>
            )}
            {successMsg && (
              <p
                role="status"
                className="text-xs font-medium text-[var(--accent)]"
              >
                {successMsg}
              </p>
            )}
          </form>
        </div>
      </div>

      {/* Visitor & Judge Feedback Wall */}
      <div className="mt-14">
        <div className="mb-6 flex items-baseline justify-between gap-4 border-b border-[var(--faint)] pb-3">
          <h3 className="font-serif-display text-2xl font-normal text-[var(--ink)]">
            Visitor &amp; Judge Feedback
          </h3>
          <span className="text-xs text-[var(--muted)] tabular-nums">
            {publishedReviews.length}{' '}
            {publishedReviews.length === 1 ? 'review' : 'reviews'}
          </span>
        </div>

        {publishedReviews.length === 0 ? (
          <div
            className="rounded-2xl border border-[var(--faint)] p-8 text-center"
            style={{ backgroundColor: 'var(--surface)' }}
          >
            <p className="text-sm text-[var(--muted)]">
              No reviews published yet. Switch to Leave Feedback above to share
              the first critique.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {publishedReviews.map((review) => (
              <article
                key={review.id}
                className="spotlight-card flex flex-col justify-between rounded-2xl border border-[var(--faint)] p-6"
                style={{ backgroundColor: 'var(--surface)' }}
              >
                <div>
                  <div className="flex items-baseline justify-between gap-2 text-xs text-[var(--accent)]">
                    <span className="font-medium text-[var(--ink)]">
                      {review.name}
                    </span>
                    <span className="truncate">{formatShortDate(review.createdAt)}</span>
                  </div>
                  <p className="mt-0.5 text-xs text-[var(--muted)]">
                    {review.role}
                  </p>
                  <p className="mt-4 text-sm leading-relaxed text-[var(--ink)]/90">
                    {review.message}
                  </p>
                </div>
                {review.aspects.length > 0 && (
                  <p className="mt-4 border-t border-[var(--faint)] pt-3 text-xs text-[var(--muted)]">
                    {review.aspects.join(' · ')}
                  </p>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
