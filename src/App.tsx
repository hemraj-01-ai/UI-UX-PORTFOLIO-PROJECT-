/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { ArrowUpRight, Mail, Phone } from 'lucide-react';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { BookShelfHero } from './components/BookShelfHero';
import { ContactSection } from './components/ContactSection';
import { Navbar } from './components/Navbar';
import { ProjectModal } from './components/ProjectModal';
import {
  ACHIEVEMENTS,
  CHAPTERS,
  DSA_TOPICS,
  PROFILE,
  PROJECTS,
  ROADMAP,
  SKILLS_GROUPS,
  type FeedbackEntry,
  type ProjectItem,
  type ShelfFormation,
  type ThemeId,
} from './data/portfolioData';
import {
  BOOK_CLICKS_KEY,
  FEEDBACK_STORAGE_KEY,
  THEME_STORAGE_KEY,
  getMostOpenedChapter,
  resolveThemeId,
  safeLoadBookClicks,
  safeLoadFeedback,
} from './utils/portfolioLogic';

export default function App() {
  const [themeId, setThemeId] = useState<ThemeId>(() => {
    try {
      return resolveThemeId(localStorage.getItem(THEME_STORAGE_KEY));
    } catch {
      return 'obsidian';
    }
  });
  const [formation, setFormation] = useState<ShelfFormation>('wave');
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [entries, setEntries] = useState<FeedbackEntry[]>(() => {
    try {
      return safeLoadFeedback(localStorage.getItem(FEEDBACK_STORAGE_KEY));
    } catch {
      return [];
    }
  });
  const [bookClicks, setBookClicks] = useState<Record<string, number>>(() => {
    try {
      return safeLoadBookClicks(localStorage.getItem(BOOK_CLICKS_KEY));
    } catch {
      return {};
    }
  });

  useEffect(() => {
    document.documentElement.dataset.theme = themeId;
    const isLight = themeId === 'parchment' || themeId === 'ivory';
    document.documentElement.classList.toggle('dark', !isLight);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, themeId);
    } catch {
      // ignore storage errors in restricted contexts
    }
  }, [themeId]);

  useEffect(() => {
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>('.editorial-reveal')
    );
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (items) => {
        items.forEach((item) => {
          if (item.isIntersecting) {
            item.target.classList.add('is-visible');
            observer.unobserve(item.target);
          }
        });
      },
      { threshold: 0.08 }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  const openChapter = (id: string) => {
    setBookClicks((prev) => {
      const next = { ...prev, [id]: (prev[id] || 0) + 1 };
      try {
        localStorage.setItem(BOOK_CLICKS_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });

    const el = document.getElementById(id);
    if (!el) return;
    el.classList.add('is-visible');
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    const heading = el.querySelector('h2');
    if (heading) {
      heading.classList.add('chapter-flash');
      window.setTimeout(() => heading.classList.remove('chapter-flash'), 1200);
    }
  };

  const handleAddEntry = (entry: FeedbackEntry) => {
    setEntries((prev) => {
      const next = [entry, ...prev];
      try {
        localStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText(PROFILE.email).catch(() => {});
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 2000);
  };

  const mostOpenedId = getMostOpenedChapter(bookClicks);
  const mostOpenedTitle =
    CHAPTERS.find((c) => c.id === mostOpenedId)?.title || null;

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)]">
      {/* Pointer halo, interactive constellation particles, and scroll progress bar across sections 01–08 */}
      <AmbientBackdrop themeId={themeId} />

      <Navbar onNavigate={openChapter} />

      <BookShelfHero
        themeId={themeId}
        formation={formation}
        onSelectTheme={setThemeId}
        onSelectFormation={setFormation}
        onOpenChapter={openChapter}
      />

      <main className="relative z-10 bg-transparent">
        {/* 01. Introduction */}
        <section
          id="intro"
          className="editorial-reveal mx-auto max-w-[1160px] border-b border-[var(--faint)] px-6 py-24"
        >
          <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
            <div>
              <span className="mb-2 block text-xs font-medium tracking-wide text-[var(--accent)]">
                01. Introduction
              </span>
              <h2 className="font-serif-display text-[clamp(2rem,4vw,3.25rem)] leading-[1.06] font-normal tracking-tight text-[var(--ink)] text-balance">
                Engineering with Rigor
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[var(--muted)]">
              {PROFILE.branch} undergraduate at {PROFILE.college}, building
              algorithmic software, AI pipelines, and hardware-integrated
              systems.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            {/* Bio & Direct Links Column */}
            <div
              className="spotlight-card stagger-item flex flex-col justify-between rounded-2xl border border-[var(--faint)] p-8 lg:col-span-7"
              style={{ backgroundColor: 'var(--surface)' }}
            >
              <div>
                <p className="text-xs font-medium tracking-wide text-[var(--accent)]">
                  {PROFILE.branch} · {PROFILE.college}
                </p>
                <h3 className="font-serif-display mt-4 text-[clamp(2rem,3.4vw,2.9rem)] leading-[1.06] font-normal text-[var(--ink)]">
                  {PROFILE.upperName}
                </h3>
                <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-[var(--muted)]">
                  Hi, I&apos;m {PROFILE.fullName} — turning first-principles
                  math and data into deployed software and intelligent systems.
                  I pair low-level algorithmic discipline in C++ and Java with
                  machine learning and interactive product engineering in Python
                  and TypeScript.
                </p>

                <dl className="mt-7 grid grid-cols-1 gap-3 border-t border-[var(--faint)] pt-6 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-xs text-[var(--muted)]">Contact No.</dt>
                    <dd className="mt-0.5">
                      <a
                        href={PROFILE.phoneHref}
                        className="font-mono-tabular font-medium text-[var(--ink)] transition-colors hover:text-[var(--accent)]"
                      >
                        {PROFILE.phoneDisplay}
                      </a>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[var(--muted)]">Email</dt>
                    <dd className="mt-0.5">
                      <a
                        href={PROFILE.emailHref}
                        className="break-all font-medium text-[var(--ink)] transition-colors hover:text-[var(--accent)]"
                      >
                        {PROFILE.email}
                      </a>
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a
                  href={PROFILE.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg px-5 py-2.5 text-xs font-medium transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                  style={{
                    backgroundColor: 'var(--btn-primary-bg)',
                    color: 'var(--btn-primary-ink)',
                  }}
                >
                  Let&apos;s Connect
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <a
                  href={PROFILE.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-[var(--faint)] px-4 py-2.5 text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                >
                  GitHub
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <a
                  href={PROFILE.emailHref}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-[var(--faint)] px-4 py-2.5 text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                >
                  <Mail className="h-3.5 w-3.5" />
                  Email
                </a>
                <a
                  href={PROFILE.phoneHref}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-[var(--faint)] px-4 py-2.5 text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                >
                  <Phone className="h-3.5 w-3.5" />
                  Call
                </a>
              </div>
            </div>

            {/* Interactive Portrait Card with Linked Hotspots for GitHub, LinkedIn, Email & Let's Connect */}
            <div className="stagger-item lg:col-span-5">
              <div
                className="portrait-float relative mx-auto aspect-[1211/1299] w-full max-w-[440px] overflow-hidden rounded-2xl border border-[var(--faint)] shadow-lg"
                style={{ backgroundColor: 'var(--surface)' }}
              >
                <img
                  src={PROFILE.portraitSrc}
                  alt="Hemraj Patil — Developer, Problem Solver, Innovator at MIT AOE"
                  referrerPolicy="no-referrer"
                  className="block h-full w-full object-cover"
                />

                {/* Hotspot: Top-right "Let's Connect →" button -> LinkedIn */}
                <a
                  href={PROFILE.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Let's Connect on LinkedIn"
                  title="Let's Connect on LinkedIn"
                  className="absolute left-[81.5%] top-[1.5%] h-[6%] w-[17%] rounded-full transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                />

                {/* Hotspot: Bottom-left GitHub icon -> GitHub profile */}
                <a
                  href={PROFILE.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Hemraj Patil on GitHub"
                  title="Open GitHub profile"
                  className="absolute left-[16.8%] top-[87.2%] h-[5.4%] w-[5.4%] rounded-full transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                />

                {/* Hotspot: Bottom-left LinkedIn icon -> LinkedIn profile */}
                <a
                  href={PROFILE.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Hemraj Patil on LinkedIn"
                  title="Open LinkedIn profile"
                  className="absolute left-[24%] top-[87.2%] h-[5.4%] w-[5.4%] rounded-full transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                />

                {/* Hotspot: Bottom-left Email icon -> mailto */}
                <a
                  href={PROFILE.emailHref}
                  aria-label="Email Hemraj Patil"
                  title="Send email to hemrajpatil0111@gmail.com"
                  className="absolute left-[31.1%] top-[87.2%] h-[5.4%] w-[5.4%] rounded-full transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                />
              </div>
              <p className="mt-3 text-center text-xs text-[var(--muted)]">
                Interactive card · Click Let&apos;s Connect, GitHub, LinkedIn,
                or Email directly on the image
              </p>
            </div>
          </div>

          {/* Balanced 4-Column Snapshot Row */}
          <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div
              className="spotlight-card stagger-item rounded-2xl border border-[var(--faint)] p-6"
              style={{ backgroundColor: 'var(--surface)' }}
            >
              <span className="text-xs font-medium text-[var(--accent)]">
                Academics
              </span>
              <div className="font-serif-display mt-4 text-3xl leading-none text-[var(--ink)] tabular-nums">
                9.4+
              </div>
              <div className="mt-1.5 text-xs text-[var(--muted)]">
                CGPA · {PROFILE.branch}
              </div>
            </div>
            <div
              className="spotlight-card stagger-item rounded-2xl border border-[var(--faint)] p-6"
              style={{ backgroundColor: 'var(--surface)' }}
            >
              <span className="text-xs font-medium text-[var(--accent)]">
                Algorithms
              </span>
              <div className="font-serif-display mt-4 text-3xl leading-none text-[var(--ink)] tabular-nums">
                350+
              </div>
              <div className="mt-1.5 text-xs text-[var(--muted)]">
                DSA Problems Solved
              </div>
            </div>
            <div
              className="spotlight-card stagger-item rounded-2xl border border-[var(--faint)] p-6"
              style={{ backgroundColor: 'var(--surface)' }}
            >
              <span className="text-xs font-medium text-[var(--accent)]">
                Institute
              </span>
              <div className="font-serif-display mt-4 text-3xl leading-none text-[var(--ink)]">
                MIT AOE
              </div>
              <div className="mt-1.5 text-xs text-[var(--muted)]">
                Alandi, Pune
              </div>
            </div>
            <div
              className="spotlight-card stagger-item rounded-2xl border border-[var(--faint)] p-6"
              style={{ backgroundColor: 'var(--surface)' }}
            >
              <span className="text-xs font-medium text-[var(--accent)]">
                Execution
              </span>
              <div className="font-serif-display mt-4 text-3xl leading-none text-[var(--ink)] tabular-nums">
                05
              </div>
              <div className="mt-1.5 text-xs text-[var(--muted)]">
                Deployed &amp; Hardware Builds
              </div>
            </div>
          </div>
        </section>

        {/* 02. Skills */}
        <section
          id="skills"
          className="editorial-reveal mx-auto max-w-[1160px] border-b border-[var(--faint)] px-6 py-24"
        >
          <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
            <div>
              <span className="mb-2 block text-xs font-medium tracking-wide text-[var(--accent)]">
                02. Technical Stack
              </span>
              <h2 className="font-serif-display text-[clamp(2rem,4vw,3.25rem)] leading-[1.06] font-normal tracking-tight text-[var(--ink)] text-balance">
                Skills &amp; Craft
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[var(--muted)]">
              Organized by language strength and verified project application —
              zero arbitrary percentage ratings.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {SKILLS_GROUPS.map((group) => (
              <div
                key={group.title}
                className="spotlight-card stagger-item rounded-2xl border border-[var(--faint)] p-6"
                style={{ backgroundColor: 'var(--surface)' }}
              >
                <span className="text-xs font-medium text-[var(--accent)]">
                  {group.category}
                </span>
                <h3 className="font-serif-display mt-2 text-2xl font-normal text-[var(--ink)]">
                  {group.title}
                </h3>
                <ul className="mt-5 space-y-2 border-t border-[var(--faint)] pt-4 text-sm text-[var(--muted)]">
                  {group.items.map((item) => (
                    <li key={item} className="leading-snug">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* 03. Internship */}
        <section
          id="internship"
          className="editorial-reveal mx-auto max-w-[1160px] border-b border-[var(--faint)] px-6 py-24"
        >
          <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
            <div>
              <span className="mb-2 block text-xs font-medium tracking-wide text-[var(--accent)]">
                03. Experience
              </span>
              <h2 className="font-serif-display text-[clamp(2rem,4vw,3.25rem)] leading-[1.06] font-normal tracking-tight text-[var(--ink)] text-balance">
                Internships &amp; Exposure
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[var(--muted)]">
              Impact-driven engineering roles, industrial AI challenges, and
              open-source collaboration.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-stretch">
            <div
              className="spotlight-card stagger-item rounded-2xl border border-[var(--faint)] p-8"
              style={{ backgroundColor: 'var(--surface)' }}
            >
              <span className="text-xs font-medium text-[var(--accent)]">
                Industry Challenge · Oct 2026
              </span>
              <h3 className="font-serif-display mt-2 text-2xl font-normal text-[var(--ink)]">
                AI Automation &amp; Visualization Participant
              </h3>
              <p className="mt-1 text-sm text-[var(--muted)]">
                Siemens — Industrial AI Track
              </p>
              <ul className="mt-6 space-y-3 border-t border-[var(--faint)] pt-5 text-sm leading-relaxed text-[var(--muted)]">
                <li>
                  <strong className="font-medium text-[var(--ink)]">
                    Problem:
                  </strong>{' '}
                  Designed a visual AI automation workflow to detect anomalies
                  and optimize real-time monitoring.
                </li>
                <li>
                  <strong className="font-medium text-[var(--ink)]">
                    Execution:
                  </strong>{' '}
                  Mapped hardware sensor telemetry into structured automated
                  decision logic with an interdisciplinary team.
                </li>
                <li>
                  <strong className="font-medium text-[var(--ink)]">
                    Outcome:
                  </strong>{' '}
                  Delivered an architecture pitch and interactive prototype
                  evaluated by industry judges.
                </li>
              </ul>
            </div>

            <div
              className="spotlight-card stagger-item flex flex-col justify-between rounded-2xl border border-[var(--faint)] p-8"
              style={{ backgroundColor: 'var(--surface)' }}
            >
              <div>
                <span className="text-xs font-medium text-[var(--accent)]">
                  Availability · 2027 Summer / Winter
                </span>
                <h3 className="font-serif-display mt-2 text-2xl font-normal text-[var(--ink)]">
                  Open for Technical Internships
                </h3>
                <p className="mt-1 text-sm text-[var(--muted)]">
                  Seeking high-ownership roles where software engineering meets
                  data science or intelligent hardware.
                </p>
                <ul className="mt-6 space-y-3 border-t border-[var(--faint)] pt-5 text-sm leading-relaxed text-[var(--muted)]">
                  <li>
                    <strong className="font-medium text-[var(--ink)]">
                      Target Roles:
                    </strong>{' '}
                    Software Engineering Intern, AI/ML Intern, Data Science
                    Intern.
                  </li>
                  <li>
                    <strong className="font-medium text-[var(--ink)]">
                      Readiness:
                    </strong>{' '}
                    Strong C++, Java, and Python fundamentals, FastAPI backends,
                    Git workflows, and rapid prototyping.
                  </li>
                  <li>
                    <strong className="font-medium text-[var(--ink)]">
                      Contribution:
                    </strong>{' '}
                    Ready for research labs, startups, and product engineering
                    teams.
                  </li>
                </ul>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href={PROFILE.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[var(--faint)] px-4 py-2 text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                >
                  Connect on LinkedIn
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <a
                  href="#contact"
                  onClick={(e) => {
                    e.preventDefault();
                    openChapter('contact');
                  }}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[var(--faint)] px-4 py-2 text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                >
                  Invite for interview
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* 04. Projects */}
        <section
          id="projects"
          className="editorial-reveal mx-auto max-w-[1160px] border-b border-[var(--faint)] px-6 py-24"
        >
          <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
            <div>
              <span className="mb-2 block text-xs font-medium tracking-wide text-[var(--accent)]">
                04. Selected Work
              </span>
              <h2 className="font-serif-display text-[clamp(2rem,4vw,3.25rem)] leading-[1.06] font-normal tracking-tight text-[var(--ink)] text-balance">
                Flagship Projects
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[var(--muted)]">
              Engineering case studies highlighting problem, method, design
              trade-off, and measurable outcome. Select any build to inspect the
              full breakdown.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:items-stretch">
            {PROJECTS.map((project) => (
              <article
                key={project.id}
                className="spotlight-card stagger-item flex flex-col justify-between rounded-2xl border border-[var(--faint)] p-7"
                style={{ backgroundColor: 'var(--surface)' }}
              >
                <div>
                  <span className="text-xs font-medium text-[var(--accent)]">
                    {project.category}
                  </span>
                  <h3 className="font-serif-display mt-2 text-2xl leading-snug font-normal text-[var(--ink)]">
                    {project.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
                    {project.summary}
                  </p>
                  <p className="mt-5 rounded-xl bg-[var(--surface-2)] p-3.5 text-xs leading-relaxed text-[var(--ink)]/90">
                    <strong className="font-medium text-[var(--accent)]">
                      Trade-off:
                    </strong>{' '}
                    {project.tradeoff}
                  </p>
                </div>

                <div className="mt-6 border-t border-[var(--faint)] pt-4">
                  <p className="text-xs text-[var(--muted)]">
                    {project.stack.join(' · ')}
                  </p>
                  <div className="mt-4 flex items-center justify-between gap-4">
                    <button
                      type="button"
                      onClick={() => setActiveProject(project)}
                      className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-medium text-[var(--accent)] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
                    >
                      Read case study
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                    <a
                      href={PROFILE.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 whitespace-nowrap text-xs text-[var(--muted)] transition-colors hover:text-[var(--ink)]"
                    >
                      GitHub
                      <ArrowUpRight className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* 05. Achievements */}
        <section
          id="achievements"
          className="editorial-reveal mx-auto max-w-[1160px] border-b border-[var(--faint)] px-6 py-24"
        >
          <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
            <div>
              <span className="mb-2 block text-xs font-medium tracking-wide text-[var(--accent)]">
                05. Recognition
              </span>
              <h2 className="font-serif-display text-[clamp(2rem,4vw,3.25rem)] leading-[1.06] font-normal tracking-tight text-[var(--ink)] text-balance">
                Achievements &amp; Honors
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[var(--muted)]">
              Verified academic milestones paired with competitive scale and
              external validation.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {ACHIEVEMENTS.map((item) => (
              <div
                key={item.title}
                className="spotlight-card stagger-item rounded-2xl border border-[var(--faint)] p-7"
                style={{ backgroundColor: 'var(--surface)' }}
              >
                <span className="text-xs font-medium text-[var(--accent)]">
                  {item.category}
                </span>
                <h3 className="font-serif-display mt-2 text-2xl font-normal text-[var(--ink)]">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[var(--muted)]">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 06. Target */}
        <section
          id="target"
          className="editorial-reveal mx-auto max-w-[1160px] border-b border-[var(--faint)] px-6 py-24"
        >
          <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
            <div>
              <span className="mb-2 block text-xs font-medium tracking-wide text-[var(--accent)]">
                06. Vision &amp; Roadmap
              </span>
              <h2 className="font-serif-display text-[clamp(2rem,4vw,3.25rem)] leading-[1.06] font-normal tracking-tight text-[var(--ink)] text-balance">
                Target Trajectory
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[var(--muted)]">
              Time-boxed milestones toward AI Engineering, core software
              systems, and quantitative problem solving.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {ROADMAP.map((phase) => (
              <div
                key={phase.title}
                className="spotlight-card stagger-item rounded-2xl border border-[var(--faint)] p-7"
                style={{ backgroundColor: 'var(--surface)' }}
              >
                <span className="text-xs font-medium text-[var(--accent)]">
                  {phase.horizon}
                </span>
                <h3 className="font-serif-display mt-2 text-2xl font-normal text-[var(--ink)]">
                  {phase.title}
                </h3>
                <ul className="mt-5 space-y-2.5 border-t border-[var(--faint)] pt-4 text-sm leading-relaxed text-[var(--muted)]">
                  {phase.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* 07. DSA Journey */}
        <section
          id="dsa"
          className="editorial-reveal mx-auto max-w-[1160px] border-b border-[var(--faint)] px-6 py-24"
        >
          <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
            <div>
              <span className="mb-2 block text-xs font-medium tracking-wide text-[var(--accent)]">
                07. Problem Solving
              </span>
              <h2 className="font-serif-display text-[clamp(2rem,4vw,3.25rem)] leading-[1.06] font-normal tracking-tight text-[var(--ink)] text-balance">
                DSA Journey
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[var(--muted)]">
              Algorithmic practice in C++17 and Python, centered on reusable
              patterns and time-space invariants.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-stretch">
            <div
              className="spotlight-card stagger-item flex flex-col justify-between rounded-2xl border border-[var(--faint)] p-8"
              style={{ backgroundColor: 'var(--surface)' }}
            >
              <div>
                <span className="text-xs font-medium text-[var(--accent)]">
                  Pattern Mastery
                </span>
                <h3 className="font-serif-display mt-2 text-2xl font-normal text-[var(--ink)]">
                  Core Topic Progression
                </h3>

                <div className="mt-6 space-y-5">
                  {DSA_TOPICS.map((topic) => (
                    <div key={topic.label}>
                      <div className="mb-1.5 flex items-baseline justify-between gap-4 text-sm">
                        <span className="text-[var(--ink)]">{topic.label}</span>
                        <span className="font-mono-tabular text-xs text-[var(--accent)]">
                          {topic.progress}%
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-2)]">
                        <div
                          className="dsa-bar-fill h-full rounded-full"
                          style={
                            {
                              '--target-w': `${topic.progress}%`,
                              backgroundColor: 'var(--accent)',
                            } as React.CSSProperties
                          }
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-8 flex flex-wrap gap-5 border-t border-[var(--faint)] pt-5 text-xs font-medium text-[var(--accent)]">
                <a
                  href={PROFILE.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline underline-offset-4"
                >
                  GitHub DSA notes
                </a>
                <a
                  href={PROFILE.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline underline-offset-4"
                >
                  LinkedIn profile
                </a>
                <a
                  href={PROFILE.emailHref}
                  className="hover:underline underline-offset-4"
                >
                  Email directly
                </a>
              </div>
            </div>

            <div
              className="spotlight-card stagger-item rounded-2xl border border-[var(--faint)] p-8"
              style={{ backgroundColor: 'var(--surface)' }}
            >
              <span className="text-xs font-medium text-[var(--accent)]">
                Complexity Spotlight
              </span>
              <h3 className="font-serif-display mt-2 text-2xl font-normal text-[var(--ink)]">
                From Brute Force to Optimal
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
                Every problem solved is logged with invariant proofs, edge
                cases, and runtime reduction notes on GitHub.
              </p>

              <ol className="mt-6 space-y-4 border-t border-[var(--faint)] pt-6 text-sm leading-relaxed text-[var(--muted)]">
                <li>
                  <strong className="font-medium text-[var(--ink)]">
                    1. Baseline:
                  </strong>{' '}
                  Verify correctness with an{' '}
                  <span className="font-mono-tabular text-[var(--ink)]">
                    O(n²)
                  </span>{' '}
                  or exponential state-space pass.
                </li>
                <li>
                  <strong className="font-medium text-[var(--ink)]">
                    2. Bottleneck:
                  </strong>{' '}
                  Spot overlapping subproblems (DP) or monotonic windows (Stack
                  and Two Pointers).
                </li>
                <li>
                  <strong className="font-medium text-[var(--ink)]">
                    3. Optimal code:
                  </strong>{' '}
                  Ship clean C++ STL reducing complexity to{' '}
                  <span className="font-mono-tabular text-[var(--ink)]">
                    O(n log n)
                  </span>{' '}
                  or{' '}
                  <span className="font-mono-tabular text-[var(--ink)]">
                    O(n)
                  </span>
                  .
                </li>
              </ol>
            </div>
          </div>
        </section>

        {/* 08. Contact & Feedback */}
        <ContactSection
          entries={entries}
          onAddEntry={handleAddEntry}
          onCopyEmail={handleCopyEmail}
          copiedEmail={copiedEmail}
        />
      </main>

      <footer className="relative z-10 border-t border-[var(--faint)] bg-[var(--bg)]/85">
        <div className="mx-auto flex max-w-[1160px] flex-wrap items-center justify-between gap-4 px-6 py-10 text-xs text-[var(--muted)]">
          <span>
            © 2026 {PROFILE.fullName} · {PROFILE.branch}, MIT AOE
          </span>
          <div className="flex flex-wrap items-center gap-5">
            {mostOpenedTitle && (
              <span className="text-[var(--accent)]">
                Most opened: {mostOpenedTitle}
              </span>
            )}
            <a
              href={PROFILE.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-[var(--ink)]"
            >
              GitHub
            </a>
            <a
              href={PROFILE.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-[var(--ink)]"
            >
              LinkedIn
            </a>
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="whitespace-nowrap text-[var(--ink)] transition-colors hover:text-[var(--accent)]"
            >
              Back to top ↑
            </a>
          </div>
        </div>
      </footer>

      <ProjectModal
        project={activeProject}
        onClose={() => setActiveProject(null)}
        onJumpContact={() => openChapter('contact')}
      />
    </div>
  );
}
