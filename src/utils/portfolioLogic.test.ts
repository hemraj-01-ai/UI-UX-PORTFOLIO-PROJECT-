import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeFormationTarget,
  createFeedbackEntry,
  getMostOpenedChapter,
  resolveThemeId,
  safeLoadBookClicks,
  safeLoadFeedback,
  stepSpring,
  validateSubmission,
} from './portfolioLogic';

test('resolveThemeId supports all 8 themes and falls back to obsidian', () => {
  assert.equal(resolveThemeId('parchment'), 'parchment');
  assert.equal(resolveThemeId('slate'), 'slate');
  assert.equal(resolveThemeId('forest'), 'forest');
  assert.equal(resolveThemeId('burgundy'), 'burgundy');
  assert.equal(resolveThemeId('teal'), 'teal');
  assert.equal(resolveThemeId('plum'), 'plum');
  assert.equal(resolveThemeId('ivory'), 'ivory');
  assert.equal(resolveThemeId('invalid-theme'), 'obsidian');
  assert.equal(resolveThemeId(null), 'obsidian');
});

test('computeFormationTarget produces distinct symmetric layouts', () => {
  const waveFirst = computeFormationTarget('wave', 0, 8);
  const waveLast = computeFormationTarget('wave', 7, 8);
  assert.ok(waveFirst.x < waveLast.x);
  assert.ok(waveFirst.z < waveLast.z);

  const fanFirst = computeFormationTarget('fan', 0, 8);
  const fanMid = computeFormationTarget('fan', 3, 8);
  assert.ok(fanMid.z > fanFirst.z);
  assert.ok(fanFirst.rotZ > 0);

  const cascadeFirst = computeFormationTarget('cascade', 0, 8);
  const cascadeLast = computeFormationTarget('cascade', 7, 8);
  assert.ok(cascadeLast.y < cascadeFirst.y);

  const archOuter = computeFormationTarget('archway', 0, 8);
  const archCenter = computeFormationTarget('archway', 3, 8);
  assert.ok(archCenter.y > archOuter.y);

  const diagFirst = computeFormationTarget('diagonal', 0, 8);
  const diagLast = computeFormationTarget('diagonal', 7, 8);
  assert.ok(diagLast.y > diagFirst.y);
  assert.ok(diagFirst.z > diagLast.z);

  const frontFirst = computeFormationTarget('front', 0, 8);
  const frontLast = computeFormationTarget('front', 7, 8);
  assert.equal(frontFirst.rotY, 0);
  assert.equal(frontFirst.y, frontLast.y);
});

test('stepSpring converges smoothly toward target', () => {
  let s = { value: 0, velocity: 0 };
  for (let i = 0; i < 60; i++) {
    s = stepSpring(s, 1, 72, 12.5, 1 / 60);
  }
  assert.ok(Math.abs(s.value - 1) < 0.02);
  assert.ok(Math.abs(s.velocity) < 0.1);
});

test('validateSubmission enforces required fields by mode', () => {
  const missingEmail = validateSubmission({
    mode: 'contact',
    name: 'Prof. Sharma',
    email: '',
    role: 'Faculty / Competition Judge',
    aspects: [],
    message: 'Would like to invite you to discuss your project.',
  });
  assert.equal(missingEmail.ok, false);

  const feedbackNoEmail = validateSubmission({
    mode: 'feedback',
    name: 'Alex',
    email: '',
    role: 'Fellow Student / Builder',
    aspects: ['3D Book Covers'],
    message: 'The book opening animation feels really crisp.',
  });
  assert.equal(feedbackNoEmail.ok, true);

  const badEmail = validateSubmission({
    mode: 'feedback',
    name: 'Alex',
    email: 'not-an-email',
    role: 'Fellow Student / Builder',
    aspects: [],
    message: 'Clean layout and nice themes.',
  });
  assert.equal(badEmail.ok, false);
});

test('safeLoadFeedback filters malformed records and preserves valid entries', () => {
  const entry = createFeedbackEntry(
    {
      mode: 'feedback',
      name: 'Maya',
      email: '',
      role: 'Faculty / Competition Judge',
      aspects: ['Animations & Theme'],
      message: 'Impressive control over light and editorial tone.',
    },
    '2026-12-19T00:00:00.000Z'
  );
  const serialized = JSON.stringify([entry, { broken: true }, null]);
  const loaded = safeLoadFeedback(serialized);
  assert.equal(loaded.length, 1);
  assert.equal(loaded[0].name, 'Maya');
  assert.deepEqual(safeLoadFeedback('not-json'), []);
});

test('book click helpers find most opened chapter safely', () => {
  const raw = JSON.stringify({ intro: 1, projects: 4, dsa: 2, bad: -1 });
  const parsed = safeLoadBookClicks(raw);
  assert.equal(parsed.bad, undefined);
  assert.equal(getMostOpenedChapter(parsed), 'projects');
  assert.equal(getMostOpenedChapter({}), null);
});
