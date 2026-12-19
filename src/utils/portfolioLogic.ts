import type { FeedbackEntry, ShelfFormation, ThemeId } from '../data/portfolioData';

export const THEME_STORAGE_KEY = 'portfolio_theme_v1';
export const FEEDBACK_STORAGE_KEY = 'portfolio_feedback_v1';
export const BOOK_CLICKS_KEY = 'portfolio_book_clicks_v1';

export interface BookPoseTarget {
  x: number;
  y: number;
  z: number;
  rotX: number;
  rotY: number;
  rotZ: number;
}

export interface SpringState {
  value: number;
  velocity: number;
}

const VALID_THEMES: ReadonlySet<ThemeId> = new Set([
  'obsidian',
  'slate',
  'forest',
  'burgundy',
  'teal',
  'plum',
  'parchment',
  'ivory',
]);

export function resolveThemeId(value: string | null | undefined): ThemeId {
  if (value && VALID_THEMES.has(value as ThemeId)) {
    return value as ThemeId;
  }
  return 'obsidian';
}

/**
 * Computes the resting 3D position and rotation for each hardcover book
 * across the six interactive showcase angles and formations.
 */
export function computeFormationTarget(
  formation: ShelfFormation,
  index: number,
  total: number
): BookPoseTarget {
  const safeTotal = Math.max(1, total);
  const center = (safeTotal - 1) / 2;
  const offset = index - center;
  const norm = safeTotal > 1 ? offset / center : 0;

  if (formation === 'fan') {
    const angle = norm * 0.56;
    const radius = 6.8;
    return {
      x: offset * 1.06,
      y: -1.04 - Math.abs(norm) * 0.22,
      z: Math.cos(angle) * radius - radius + 0.42,
      rotX: -0.03,
      rotY: -angle * 0.42 + 0.08,
      rotZ: -norm * 0.11,
    };
  }

  if (formation === 'cascade') {
    return {
      x: offset * 1.02,
      y: -0.88 - index * 0.075,
      z: -0.58 + index * 0.16,
      rotX: -0.04,
      rotY: 0.22 - norm * 0.08,
      rotZ: 0.02,
    };
  }

  if (formation === 'archway') {
    const arch = 1 - norm * norm;
    return {
      x: offset * 1.06,
      y: -1.32 + arch * 0.44,
      z: -0.35 + arch * 0.48,
      rotX: 0.08 * arch,
      rotY: -norm * 0.34,
      rotZ: -norm * 0.09,
    };
  }

  if (formation === 'diagonal') {
    return {
      x: offset * 1.04,
      y: -1.24 + index * 0.065,
      z: 0.32 - index * 0.12,
      rotX: -0.08,
      rotY: -0.28 + norm * 0.12,
      rotZ: -0.04,
    };
  }

  if (formation === 'front') {
    return {
      x: offset * 1.08,
      y: -1.02,
      z: 0.06,
      rotX: 0,
      rotY: 0,
      rotZ: 0,
    };
  }

  // Default 'wave' formation: balanced editorial shelf with zero cover occlusion
  return {
    x: offset * 1.05,
    y: -1.04 + Math.cos(norm * Math.PI * 0.5) * 0.1,
    z: -0.32 + index * 0.09,
    rotX: 0,
    rotY: 0.12,
    rotZ: 0,
  };
}

/**
 * Second-order damped spring integrator with sub-stepping for smooth,
 * frame-rate independent book motion.
 */
export function stepSpring(
  state: SpringState,
  target: number,
  stiffness: number,
  damping: number,
  dt: number
): SpringState {
  const clampedDt = Math.min(0.05, Math.max(0, dt));
  const substeps = 4;
  const step = clampedDt / substeps;
  let { value, velocity } = state;

  for (let i = 0; i < substeps; i++) {
    const force = (target - value) * stiffness - velocity * damping;
    velocity += force * step;
    value += velocity * step;
  }

  return { value, velocity };
}

export interface SubmissionInput {
  mode: 'contact' | 'feedback';
  name: string;
  email: string;
  role: string;
  aspects: string[];
  message: string;
}

export interface ValidationResult {
  ok: boolean;
  error: string | null;
}

export function validateSubmission(input: SubmissionInput): ValidationResult {
  const name = input.name.trim();
  const email = input.email.trim();
  const message = input.message.trim();

  if (name.length < 2) {
    return { ok: false, error: 'Please enter your name (at least 2 characters).' };
  }

  if (email.length > 0 && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: 'Please enter a valid email address or leave it blank.' };
  }

  if (input.mode === 'contact' && email.length === 0) {
    return { ok: false, error: 'Please include an email address so I can reply to your inquiry.' };
  }

  if (message.length < 8) {
    return { ok: false, error: 'Please write at least 8 characters in your message.' };
  }

  return { ok: true, error: null };
}

export function createFeedbackEntry(
  input: SubmissionInput,
  nowIso = new Date().toISOString()
): FeedbackEntry {
  const id = `entry_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  return {
    id,
    mode: input.mode,
    name: input.name.trim(),
    email: input.email.trim(),
    role: input.role,
    aspects: input.mode === 'feedback' ? [...input.aspects] : [],
    message: input.message.trim(),
    createdAt: nowIso,
  };
}

export function safeLoadFeedback(raw: string | null): FeedbackEntry[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is FeedbackEntry =>
        Boolean(item) &&
        typeof item.id === 'string' &&
        typeof item.name === 'string' &&
        typeof item.message === 'string' &&
        typeof item.role === 'string' &&
        Array.isArray(item.aspects)
    );
  } catch {
    return [];
  }
}

export function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Recent';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function safeLoadBookClicks(raw: string | null): Record<string, number> {
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const out: Record<string, number> = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (typeof v === 'number' && Number.isFinite(v) && v >= 0) {
        out[k] = v;
      }
    }
    return out;
  } catch {
    return {};
  }
}

export function getMostOpenedChapter(
  clicks: Record<string, number>
): string | null {
  let topKey: string | null = null;
  let topVal = 0;
  for (const [k, v] of Object.entries(clicks)) {
    if (v > topVal) {
      topVal = v;
      topKey = k;
    }
  }
  return topKey;
}
