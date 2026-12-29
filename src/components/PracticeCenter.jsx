import React from 'react';
import { ArrowLeft, BookOpen, RefreshCw, Target, Heart } from 'lucide-react';

export default function PracticeCenter({ onBack, onNavigate, level, userData }) {
  const missed = Object.values(userData.verseProgress || {}).filter(p => p.incorrectCount > 0 &&
    !['book-order', 'verse-scramble', 'fill-blank'].every(k => (p.practiceMastery?.[k]?.consecutivePerfects || 0) >= 2)).length;
  const paths = [
    ['beginner-practice', BookOpen, 'Memory Verse Practice', level + ' difficulty · Four memory skills, guided mastery, hints and Bible basics.'],
    ['practice-review', RefreshCw, 'Targeted Review', missed + ' verses to review · Revisit mistakes and mastered verses.'],
    ['smart-practice', Target, 'Smart Practice', 'A rotating session of weaker skills, new unlocked verses and reviews due.'],
    ['personal-verse-bank', Heart, 'Personal Verse Bank', 'Study and practice your saved passages and groups.']
  ];
  return <section className="space-y-4" data-no-pull-refresh>
    <button type="button" onClick={onBack} className="flex items-center gap-2 text-teal-200 min-h-[44px]"><ArrowLeft size={20}/> Home</button>
    <div className="rounded-xl bg-gradient-to-br from-slate-800 to-teal-950 border border-teal-600/60 p-4 sm:p-6">
      <h2 className="text-2xl font-bold text-white">Practice Center</h2>
      <p className="text-slate-300 mt-2">Train at your own pace. Memory practice and review do not spend points or change your earned level.</p>
    </div>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      {paths.map(([view, Icon, title, description]) => <button type="button" key={view} onClick={() => onNavigate(view)}
        className="w-full min-h-[100px] text-left rounded-xl border border-slate-600 bg-slate-800 p-4 hover:border-teal-400 focus-visible:outline-2 focus-visible:outline-teal-300">
        <div className="flex items-center gap-3 text-teal-200 font-bold text-lg"><Icon size={24} className="shrink-0"/>{title}</div>
        <p className="mt-2 text-slate-300 text-sm">{description}</p>
      </button>)}
    </div>
  </section>;
}
