import React, { useState } from 'react';
import { BarChart3, Flame, BookOpen, TrendingUp, ChevronDown } from 'lucide-react';
import { getPersonalMasteryAnalytics } from '../services/personalVerseReview';

const LEVELS = ['New / needs practice','Learning','Familiar','Mastered','Retained','Long-term'];
const pct = value => value === null ? '—' : value + '%';
const shortDate = day => { const [y,m,d] = day.split('-').map(Number); return new Date(y,m-1,d).toLocaleDateString(undefined,{month:'short',day:'numeric'}); };

export default function PersonalMasteryAnalytics({verses, progress, now}) {
  const [expanded,setExpanded] = useState(false);
  const [days,setDays] = useState(7);
  const [showAllBooks,setShowAllBooks] = useState(false);
  const data = getPersonalMasteryAnalytics(verses,progress,now,days);
  const maxAttempts = Math.max(1,...data.trend.map(row=>row.attempts));
  const tile = 'rounded-lg bg-slate-900 p-3 min-w-0';
  const bookRows = showAllBooks ? data.books : data.books.slice(0,5);
  return (
    <section className="rounded-xl bg-slate-800/60 border border-slate-600 p-4 space-y-3" aria-label="Scripture Mastery Analytics">
      <button type="button" className="flex items-center gap-2 w-full text-left min-h-[44px]" aria-expanded={expanded} onClick={()=>setExpanded(v=>!v)}>
        <BarChart3 className="text-cyan-300 shrink-0" size={23}/>
        <span className="font-bold text-cyan-200 flex-1">Scripture Mastery Analytics</span>
        <ChevronDown size={18} className={'shrink-0 transition-transform '+(expanded?'rotate-180':'')}/>
      </button>
      <div className="grid grid-cols-3 gap-2 text-center">
        <div className={tile}><Flame size={18} className="mx-auto text-amber-300"/><strong className="block text-lg text-amber-300">{data.currentStreak}</strong><span className="text-xs">Day streak</span></div>
        <div className={tile}><BookOpen size={18} className="mx-auto text-cyan-300"/><strong className="block text-lg text-cyan-300">{data.stats.percent}%</strong><span className="text-xs">Mastery</span></div>
        <div className={tile}><TrendingUp size={18} className="mx-auto text-emerald-300"/><strong className="block text-lg text-emerald-300">{data.longTerm}</strong><span className="text-xs">Long-term</span></div>
      </div>
      {expanded && <div className="space-y-5">
        <p className="text-xs text-slate-400">All saved verses across your Personal Bank. Shared verses count once per translation. Review streaks are separate from the main Sword Drill streak.</p>
        <div className="grid grid-cols-2 gap-2">
          <div className={tile}><span className="text-xs text-slate-400">Best review streak</span><strong className="block text-xl">{data.bestStreak} days</strong></div>
          <div className={tile}><span className="text-xs text-slate-400">Recorded review days</span><strong className="block text-xl">{data.activeDays}</strong></div>
          <div className={tile}><span className="text-xs text-slate-400">Saved-verse accuracy</span><strong className="block text-xl">{pct(data.stats.accuracy)}</strong></div>
          <div className={tile}><span className="text-xs text-slate-400">Saved-verse reviews</span><strong className="block text-xl">{data.stats.attempts}</strong></div>
        </div>
        <div className="space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-2"><h3 className="font-bold">Review activity & retention</h3><div className="flex gap-1">{[7,30].map(n=><button type="button" key={n} aria-pressed={days===n} onClick={()=>setDays(n)} className={'rounded px-3 min-h-[44px] text-sm '+(days===n?'bg-cyan-700':'bg-slate-700')}>{n} days</button>)}</div></div>
          <div className="grid grid-cols-2 gap-2">
            <div className={tile}><span className="text-xs text-slate-400">Review accuracy</span><strong className="block text-xl text-cyan-300">{pct(data.accuracy)}</strong><span className="text-xs">{data.totals.attempts} attempts</span></div>
            <div className={tile}><span className="text-xs text-slate-400">Scheduled recall</span><strong className="block text-xl text-emerald-300">{pct(data.retention)}</strong><span className="text-xs">{data.totals.scheduledAttempts} due recalls</span></div>
          </div>
          <div className="rounded-lg bg-slate-900 p-3">
            <h4 className="text-sm font-semibold mb-2">Daily reviews</h4>
            <div className="flex items-end gap-1 h-28" role="img" aria-label={data.trend.map(row=>shortDate(row.day)+': '+row.attempts+' reviews').join('; ')}>
              {data.trend.map(row=><div key={row.day} className="flex-1 min-w-0 bg-slate-800 rounded-t relative h-full flex items-end" title={shortDate(row.day)+': '+row.attempts+' reviews'}><div className="w-full bg-cyan-500 rounded-t" style={{height:(100*row.attempts/maxAttempts)+'%'}}/></div>)}
            </div><div className="flex justify-between text-xs text-slate-400 mt-1"><span>{shortDate(data.trend[0].day)}</span><span>{shortDate(data.trend[data.trend.length-1].day)}</span></div>
          </div>
          <div className="rounded-lg bg-slate-900 p-3">
            <h4 className="text-sm font-semibold mb-2">Scheduled recall rate</h4>
            <div className="flex items-end gap-1 h-24" role="img" aria-label={data.trend.map(row=>shortDate(row.day)+': '+(row.retention===null?'no scheduled recall':pct(row.retention))).join('; ')}>
              {data.trend.map(row=><div key={row.day} className="flex-1 min-w-0 h-full rounded-t bg-slate-800 flex items-end" title={shortDate(row.day)+': '+pct(row.retention)}><div className={row.retention===null?'w-full bg-slate-600':'w-full rounded-t bg-emerald-500'} style={{height:row.retention===null?'2px':Math.max(2,row.retention)+'%'}}/></div>)}
            </div>
            <div className="flex justify-between text-xs text-slate-400 mt-1"><span>{shortDate(data.trend[0].day)}</span><span>{shortDate(data.trend[data.trend.length-1].day)}</span></div>
            <p className="text-xs text-slate-400 mt-2">Correct answers on previously studied verses when due. Gray means no scheduled recalls recorded.</p>
          </div>
          <p className="text-xs text-slate-400">Detailed charts start with this update; older attempts are not reconstructed. Existing lifetime totals and last review dates are retained.</p>
        </div>
        <div className="space-y-2">
          <h3 className="font-bold">Mastery by Bible book</h3>
          {data.strongest && <div className="grid grid-cols-2 gap-2">
            <div className={tile}><span className="text-xs text-emerald-300">Strongest practiced book</span><strong className="block break-words">{data.strongest.book}</strong><span className="text-xs">{data.strongest.mastery}% mastered</span></div>
            <div className={tile}><span className="text-xs text-amber-300">Needs most practice</span><strong className="block break-words">{data.weakest.book}</strong><span className="text-xs">{data.weakest.mastery}% mastered</span></div>
          </div>}
          {!bookRows.length && <p className="text-sm text-slate-400">Save verses to see book-level statistics.</p>}
          {bookRows.map(book=><div key={book.book} className={tile}><div className="flex justify-between gap-2 text-sm"><strong>{book.book}</strong><span>{book.mastered}/{book.total} mastered</span></div><div className="h-2 bg-slate-700 rounded-full overflow-hidden my-2"><div className="h-full bg-cyan-400" style={{width:book.mastery+'%'}}/></div><p className="text-xs text-slate-400">{pct(book.accuracy)} accuracy · {book.weak} weak · {book.due} due{!book.attempts?' · Not practiced':''}</p></div>)}
          {data.books.length>5 && <button type="button" onClick={()=>setShowAllBooks(v=>!v)} className="min-h-[44px] text-sm text-cyan-300">{showAllBooks?'Show fewer books':'Show all '+data.books.length+' books'}</button>}
        </div>
        <div className="space-y-2"><h3 className="font-bold">Long-term memorization</h3>{LEVELS.map((label,i)=><div key={label} className="flex items-center gap-2 text-xs"><span className="w-32 shrink-0">{i} · {label}</span><div className="flex-1 h-2 rounded-full overflow-hidden bg-slate-700"><div className={'h-full '+(i>=3?'bg-emerald-500':'bg-cyan-500')} style={{width:(data.stats.total?100*data.levels[i]/data.stats.total:0)+'%'}}/></div><span className="w-8 text-right">{data.levels[i]}</span></div>)}<p className="text-xs text-slate-400">Level 5 indicates a 30-day review interval, not a guarantee of permanent recall.</p></div>
      </div>}
    </section>
  );
}
