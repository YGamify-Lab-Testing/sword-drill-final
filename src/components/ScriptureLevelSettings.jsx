import React, { useState } from 'react';
import { LEVEL_DESCRIPTIONS, PLACEMENT_QUESTIONS, PRACTICE_LEVEL_OPTIONS, effectivePracticeLevel, normalizePracticeProfile, recommendPracticeLevel } from '../services/scripturePracticeProfile';

const button = 'rounded-lg border border-slate-500 bg-slate-700 hover:bg-slate-600 text-white px-3 py-3';
const primary = 'rounded-lg bg-teal-700 hover:bg-teal-600 text-white font-semibold px-4 py-3';
export default function ScriptureLevelSettings({ profile, earnedLevel, onSave, compact = false }) {
  const saved = normalizePracticeProfile(profile);
  const [selected, setSelected] = useState(saved?.level || 'Auto');
  const [answers, setAnswers] = useState([]);
  const [placementOpen, setPlacementOpen] = useState(compact && !saved);
  const [expanded, setExpanded] = useState(!compact || !saved);
  const recommendation = recommendPracticeLevel(answers);
  const current = effectivePracticeLevel(profile, earnedLevel);
  function save(level) {
    setSelected(level);
    setPlacementOpen(false);
    setAnswers([]);
    onSave(level);
    if (compact) setExpanded(false);
  }
  return <section data-tutorial="practice-level-setting" className="rounded-xl border border-teal-600/60 bg-slate-800 p-4 space-y-3">
    <div className="flex items-center justify-between gap-2">
      <div><h3 className="font-bold text-teal-200 text-lg">Scripture memorization level</h3><p className="text-sm text-slate-300">Current practice: <strong>{current}</strong>{(!saved || saved.level === 'Auto') ? ' · follows game level' : ''}</p></div>
      {compact && saved && <button type="button" className={button} aria-expanded={expanded} onClick={() => setExpanded(v => !v)}>{expanded ? 'Close' : 'Change'}</button>}
    </div>
    {expanded && <>
      <p className="text-sm text-slate-200">Choose a comfortable starting level or take a three-question self-assessment. You can change it anytime. This changes practice difficulty, not your earned rank, points or unlocks.</p>
      {!placementOpen && <>
        <label htmlFor="scripture-practice-level" className="block text-sm font-semibold text-slate-200">Choose level</label>
        <select id="scripture-practice-level" value={selected} onChange={e => setSelected(e.target.value)} className="w-full rounded-lg bg-slate-900 text-white p-3 border border-slate-500">
          {PRACTICE_LEVEL_OPTIONS.map(level => <option key={level} value={level}>{level === 'Auto' ? 'Follow my Sword Drill level' : level}</option>)}
        </select>
        <p className="text-sm text-slate-300">{LEVEL_DESCRIPTIONS[selected]}</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={primary} onClick={() => save(selected)}>Save level</button>
          <button type="button" className={button} onClick={() => { setAnswers([]); setPlacementOpen(true); }}>Find my level (3 questions)</button>
          {compact && !saved && <button type="button" className={button} onClick={() => save('Auto')}>Skip for now</button>}
        </div>
      </>}
      {placementOpen && !recommendation && <div className="space-y-3" data-no-pull-refresh>
        <p className="text-xs text-teal-300">Question {answers.length + 1} of {PLACEMENT_QUESTIONS.length}</p>
        <p className="font-semibold text-white">{PLACEMENT_QUESTIONS[answers.length].prompt}</p>
        <div className="grid gap-2">{PLACEMENT_QUESTIONS[answers.length].options.map((label, index) => <button type="button" key={label} className={button + ' text-left'} onClick={() => setAnswers(prev => prev.length < PLACEMENT_QUESTIONS.length ? [...prev, index] : prev)}>{label}</button>)}</div>
        <div className="flex gap-2"><button type="button" className={button} disabled={!answers.length} onClick={() => setAnswers(prev => prev.slice(0, -1))}>Previous</button><button type="button" className={button} onClick={() => { setAnswers([]); setPlacementOpen(false); }}>Choose level manually</button>{compact && !saved && <button type="button" className={button} onClick={() => save('Auto')}>Skip for now</button>}</div>
      </div>}
      {placementOpen && recommendation && <div className="space-y-3 rounded-lg bg-teal-950/50 p-3" role="status">
        <p className="font-semibold text-teal-200">Suggested starting level: {recommendation}</p>
        <p className="text-sm text-slate-200">{LEVEL_DESCRIPTIONS[recommendation]} This suggestion is based on your answers, not a formal proficiency test.</p>
        <div className="flex flex-wrap gap-2"><button type="button" className={primary} onClick={() => save(recommendation)}>Use {recommendation}</button><button type="button" className={button} onClick={() => { setSelected(recommendation); setAnswers([]); setPlacementOpen(false); }}>Choose another level</button></div>
      </div>}
    </>}
  </section>;
}
