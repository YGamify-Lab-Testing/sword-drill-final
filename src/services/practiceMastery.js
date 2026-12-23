// Independent practice progress — never touches the main quiz economy.
export const MASTERY_MODES = ['fill', 'choice', 'recall', 'scramble'];
export const MASTERY_TARGET = 3;
export const FIRST_BATCH = 3;
export const NEXT_BATCH = 2;
export const REVIEW_INTERVAL_MS = 3 * 24 * 60 * 60 * 1000;

const STARTERS = {
  Beginner: ['Psalm 23:1', '1 John 4:19', 'Genesis 1:1', 'Psalm 56:3', 'Romans 3:23', 'Philippians 4:13', 'John 11:35', '1 Thessalonians 5:16', '1 Thessalonians 5:17'],
  Intermediate: ['Hebrews 13:8', 'John 8:32', 'James 1:22'],
  Advanced: ['Philippians 1:6', 'James 1:17', 'Micah 6:8'],
  Elite: ['James 1:17', 'Ephesians 2:10', 'Hebrews 4:12']
};

export function masteryCatalog(level, references) {
  const pool = [...new Set(references)];
  const preferred = (STARTERS[level] || []).filter(ref => pool.includes(ref));
  // Single verses before passages; all four modes use this exact same catalog.
  const rest = pool.filter(ref => !preferred.includes(ref));
  const single = rest.filter(ref => !/\d\s*[-–—]\s*\d/.test(ref));
  const spans = rest.filter(ref => !single.includes(ref));
  return [...preferred, ...single, ...spans];
}

export const masteryStorageKey = (owner, level, translation) =>
  ['sword-drill', 'practice-mastery', 'v1', owner || 'guest', level, translation].map(encodeURIComponent).join(':');

export function newMastery(catalog) {
  return { version: 1, unlocked: Math.min(FIRST_BATCH, catalog.length), progress: {} };
}

export function masteryCell(state, reference, mode) {
  return state.progress[reference]?.[mode] || { correct: 0, lastCorrectAt: 0, needsReview: false };
}

export function verseMastered(state, reference) {
  return MASTERY_MODES.every(mode => masteryCell(state, reference, mode).correct >= MASTERY_TARGET);
}

export function reviewDue(cell, now = Date.now()) {
  return cell.correct >= MASTERY_TARGET &&
    (cell.needsReview || now - cell.lastCorrectAt >= REVIEW_INTERVAL_MS);
}

export function activeReferences(state, catalog) {
  return catalog.slice(0, state.unlocked);
}

export function restoreMastery(raw, catalog) {
  if (!raw || raw.version !== 1 || !Number.isInteger(raw.unlocked)) return newMastery(catalog);
  const unlocked = Math.min(catalog.length, Math.max(Math.min(FIRST_BATCH, catalog.length), raw.unlocked));
  const progress = {};
  for (const reference of catalog.slice(0, unlocked)) {
    const source = raw.progress?.[reference];
    if (!source) continue;
    const row = {};
    for (const mode of MASTERY_MODES) {
      const cell = source[mode];
      if (!cell || !Number.isFinite(cell.correct)) continue;
      row[mode] = {
        correct: Math.min(MASTERY_TARGET, Math.max(0, Math.floor(cell.correct))),
        lastCorrectAt: Number.isFinite(cell.lastCorrectAt) && cell.lastCorrectAt >= 0 ? cell.lastCorrectAt : 0,
        needsReview: cell.needsReview === true
      };
    }
    progress[reference] = row;
  }
  // Reject an impossible saved unlock count: prior batches must actually be mastered.
  let validated = Math.min(FIRST_BATCH, catalog.length);
  const candidate = { version: 1, unlocked, progress };
  while (validated < unlocked && catalog.slice(0, validated).every(ref => verseMastered(candidate, ref))) {
    validated = Math.min(unlocked, validated + NEXT_BATCH);
  }
  for (const ref of catalog.slice(validated)) delete progress[ref];
  return { version: 1, unlocked: validated, progress };
}

export function loadMastery(key, catalog, storage) {
  try {
    const target = storage || window.localStorage;
    return restoreMastery(JSON.parse(target.getItem(key)), catalog);
  } catch (_) {
    return newMastery(catalog);
  }
}

export function saveMastery(key, state, storage) {
  try {
    const target = storage || window.localStorage;
    target.setItem(key, JSON.stringify(state));
    return true;
  } catch (_) { return false; }
}

export function recordMasteryAttempt(state, catalog, reference, mode, clean, now = Date.now()) {
  if (!MASTERY_MODES.includes(mode) || !activeReferences(state, catalog).includes(reference)) return state;
  const previous = masteryCell(state, reference, mode);
  if (!clean && (previous.correct < MASTERY_TARGET || previous.needsReview)) return state;
  const cell = clean
    ? { correct: Math.min(MASTERY_TARGET, previous.correct + 1), lastCorrectAt: now, needsReview: false }
    : { ...previous, needsReview: true };
  const next = { ...state, progress: { ...state.progress, [reference]: { ...state.progress[reference], [mode]: cell } } };
  // Only expand once the entire cumulative unlocked set has passed every mode.
  if (clean && next.unlocked < catalog.length && activeReferences(next, catalog).every(ref => verseMastered(next, ref))) {
    next.unlocked = Math.min(catalog.length, next.unlocked + NEXT_BATCH);
  }
  return next;
}

export function masteryTaskList(state, catalog, { mode, lastRef, lastMode, reviewOnly = false, now = Date.now() } = {}) {
  const modes = mode && MASTERY_MODES.includes(mode) ? [mode] : MASTERY_MODES;
  const tasks = activeReferences(state, catalog).flatMap((reference, order) =>
    modes.map((kind, skillOrder) => {
      const cell = masteryCell(state, reference, kind);
      return { reference, mode: kind, order, skillOrder, cell, due: reviewDue(cell, now) };
    }));
  const available = reviewOnly ? tasks.filter(task => verseMastered(state, task.reference)) : tasks;
  return available.sort((a, b) => {
    // Work on the weakest skill first; review-only puts due and oldest reviews first.
    const rank = task => task.cell.correct < MASTERY_TARGET ? 0 : task.due ? 1 : 2;
    return rank(a) - rank(b) ||
      a.cell.correct - b.cell.correct ||
      Number(a.reference === lastRef) - Number(b.reference === lastRef) ||
      Number(a.mode === lastMode) - Number(b.mode === lastMode) ||
      a.cell.lastCorrectAt - b.cell.lastCorrectAt ||
      a.order - b.order || a.skillOrder - b.skillOrder;
  });
}

export function masterySummary(state, catalog, now = Date.now()) {
  const active = activeReferences(state, catalog);
  const cells = active.flatMap(reference => MASTERY_MODES.map(mode => masteryCell(state, reference, mode)));
  return {
    unlocked: active.length,
    mastered: active.filter(ref => verseMastered(state, ref)).length,
    correct: cells.reduce((sum, cell) => sum + cell.correct, 0),
    goal: active.length * MASTERY_MODES.length * MASTERY_TARGET,
    due: active.filter(reference => verseMastered(state, reference)).flatMap(reference => MASTERY_MODES.map(mode => masteryCell(state, reference, mode))).filter(cell => reviewDue(cell, now)).length,
    remaining: catalog.length - active.length
  };
}
