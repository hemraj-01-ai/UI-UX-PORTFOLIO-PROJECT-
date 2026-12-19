import { useEffect } from 'react';
import { X } from 'lucide-react';
import type { ProjectItem } from '../data/portfolioData';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
  onJumpContact: () => void;
}

export function ProjectModal({
  project,
  onClose,
  onJumpContact,
}: ProjectModalProps) {
  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="modal-animate relative max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[var(--faint)] p-8 shadow-xl"
        style={{ backgroundColor: 'var(--surface)' }}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close case study"
          className="absolute top-6 right-6 flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--faint)] text-[var(--muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
        >
          <X className="h-4 w-4" />
        </button>

        <p className="text-xs font-medium tracking-wide text-[var(--accent)]">
          {project.category}
        </p>
        <h3
          id="project-modal-title"
          className="font-serif-display mt-2 pr-12 text-3xl leading-tight font-normal text-[var(--ink)] text-balance"
        >
          {project.title}
        </h3>

        <p className="mt-4 text-[15px] leading-relaxed text-[var(--muted)]">
          {project.summary}
        </p>

        <div className="mt-6 space-y-5 border-t border-[var(--faint)] pt-6">
          <div>
            <h4 className="text-xs font-medium tracking-wide text-[var(--accent)]">
              Problem Context
            </h4>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink)]/90">
              {project.problem}
            </p>
          </div>
          <div>
            <h4 className="text-xs font-medium tracking-wide text-[var(--accent)]">
              Engineering Approach
            </h4>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink)]/90">
              {project.approach}
            </p>
          </div>
          <div className="rounded-xl border border-[var(--faint)] bg-[var(--surface-2)] p-4">
            <h4 className="text-xs font-medium tracking-wide text-[var(--accent)]">
              Key Trade-off Solved
            </h4>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink)]/90">
              {project.tradeoff}
            </p>
          </div>
          <div>
            <h4 className="text-xs font-medium tracking-wide text-[var(--accent)]">
              Outcome
            </h4>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink)]/90">
              {project.outcome}
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--faint)] pt-5">
          <div className="text-xs text-[var(--muted)]">
            {project.stack.join(' · ')}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {project.links.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="whitespace-nowrap shrink-0 rounded-lg border border-[var(--faint)] px-3.5 py-2 text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                onClose();
                onJumpContact();
              }}
              className="whitespace-nowrap shrink-0 rounded-lg px-4 py-2 text-xs font-medium transition-opacity hover:opacity-90"
              style={{
                backgroundColor: 'var(--btn-primary-bg)',
                color: 'var(--btn-primary-ink)',
              }}
            >
              Discuss This Build
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
