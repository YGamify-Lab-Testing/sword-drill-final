import React, { useLayoutEffect, useRef, useState } from 'react';
import { Shield, AlertTriangle, CheckCircle, Lock } from 'lucide-react';
import {
  MAX_EXAM_FOCUS_BREAKS,
  initialExamIntegrity,
  updateExamIntegrity
} from '../services/academyExamIntegrity';

const checks = [
  'I have closed other apps, tabs and study resources.',
  'I will remain in the exam window until I submit my exam.',
  'I will answer independently, without outside help or unauthorized materials.'
];

// Mount only at the exam boundary, never around the course itself.
// A retry must mount a new guard (or use a new attempt key).
export default function AcademyExamGuard({ children, completed = false, onAbort }) {
  const [confirmed, setConfirmed] = useState([false, false, false]);
  const [accepted, setAccepted] = useState(false);
  const [integrity, setIntegrity] = useState(initialExamIntegrity);
  const liveIntegrity = useRef(integrity);
  const content = useRef(null);
  const monitored = accepted && !completed && !integrity.blocked;

  useLayoutEffect(() => {
    if (!monitored) return undefined;
    const visible = () => document.visibilityState !== 'hidden';
    const change = focused => {
      const next = updateExamIntegrity(liveIntegrity.current, focused);
      if (next === liveIntegrity.current) return;
      liveIntegrity.current = next;
      // Block interaction synchronously, including during a rapid switch.
      if (content.current) content.current.inert = !next.focused || next.blocked;
      setIntegrity(next);
    };
    const lose = () => change(false);
    const regain = () => { if (visible()) change(true); };
    const visibility = () => {
      if (!visible()) lose();
      else if (document.hasFocus()) regain();
    };
    // Reject a queued answer/submission if a departure occurred before React rendered.
    const protect = event => {
      if (!liveIntegrity.current.focused || liveIntegrity.current.blocked || !visible()) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    };
    window.addEventListener('blur', lose);
    window.addEventListener('focus', regain);
    window.addEventListener('pagehide', lose);
    window.addEventListener('pageshow', visibility);
    document.addEventListener('visibilitychange', visibility);
    const guardedNode = content.current;
    const events = ['click', 'keydown', 'submit'];
    events.forEach(type => guardedNode?.addEventListener(type, protect, true));
    if (!visible() || !document.hasFocus()) lose();
    return () => {
      window.removeEventListener('blur', lose);
      window.removeEventListener('focus', regain);
      window.removeEventListener('pagehide', lose);
      window.removeEventListener('pageshow', visibility);
      document.removeEventListener('visibilitychange', visibility);
      events.forEach(type => guardedNode?.removeEventListener(type, protect, true));
      if (guardedNode) guardedNode.inert = false;
    };
  }, [monitored]);

  const allChecked = confirmed.every(Boolean);
  const start = () => {
    if (!allChecked || document.visibilityState === 'hidden' || !document.hasFocus()) return;
    const fresh = initialExamIntegrity();
    liveIntegrity.current = fresh;
    setIntegrity(fresh);
    setAccepted(true);
  };

  const back = (
    <button type="button" onClick={onAbort} className="w-full rounded-lg bg-slate-700 hover:bg-slate-600 px-4 py-3 text-white font-semibold">
      Back to Course
    </button>
  );

  if (!accepted) return (
    <div className="min-h-screen bg-gradient-to-br from-slate-800 to-slate-950 px-4 py-8">
      <section className="max-w-xl mx-auto rounded-2xl border border-amber-500/40 bg-slate-900 overflow-hidden">
        <header className="bg-gradient-to-r from-amber-700 to-orange-700 p-5">
          <div className="flex items-center gap-3"><Shield size={28} className="text-white" /><h2 className="text-2xl font-bold text-white">Exam Integrity Checklist</h2></div>
          <p className="text-amber-100 mt-2">Complete these checks immediately before each exam attempt.</p>
        </header>
        <div className="p-5 space-y-4">
          <p className="text-slate-200 text-sm">Course readings, study activities and unit quizzes do not require these checks. Formal exams are independent assessments.</p>
          {checks.map((label, index) => (
            <label key={label} className="flex items-start gap-3 rounded-xl border border-slate-600 p-4 text-slate-100 cursor-pointer">
              <input type="checkbox" className="mt-1 h-5 w-5 shrink-0 accent-emerald-500" checked={confirmed[index]} onChange={e => {
                const checked = e.target.checked;
                setConfirmed(prev => prev.map((value, i) => i === index ? checked : value));
              }} />
              <span>{label}</span>
            </label>
          ))}
          <div className="rounded-xl border border-amber-500/40 bg-amber-950/40 p-4 text-amber-200 text-sm space-y-2">
            <p className="font-semibold">Exam focus policy</p>
            <p>Switching tabs, leaving the app, or losing window focus pauses the exam. You may return from up to {MAX_EXAM_FOCUS_BREAKS} interruptions. The next interruption ends the attempt; your saved coursework is not affected.</p>
            <p>Device interruptions, including calls or system dialogs, may count. Silence notifications before starting. Guided Access or screen pinning is optional.</p>
          </div>
          <button type="button" disabled={!allChecked} onClick={start} className="flex items-center justify-center gap-2 w-full px-4 py-3 rounded-lg bg-emerald-700 hover:bg-emerald-600 disabled:bg-slate-700 disabled:text-slate-400 font-bold text-white">
            {allChecked ? <CheckCircle size={20} /> : <Lock size={20} />} Start Exam
          </button>
          {back}
        </div>
      </section>
    </div>
  );

  if (integrity.blocked && !completed) return (
    <div className="min-h-screen bg-slate-950 p-4 flex items-center justify-center">
      <section role="alert" className="max-w-md w-full rounded-2xl border border-red-500/50 bg-slate-900 p-6 space-y-4 text-white">
        <AlertTriangle className="text-red-400" size={36} />
        <h2 className="text-xl font-bold">Exam attempt ended</h2>
        <p>You exceeded the {MAX_EXAM_FOCUS_BREAKS}-interruption limit. This unfinished attempt will not be scored or earn exam credit.</p>
        <p className="text-slate-300">Your previously completed lessons and quizzes remain saved. Return to the course and start a new exam when ready.</p>
        {back}
      </section>
    </div>
  );

  const paused = !completed && !integrity.focused;
  return (
    <>
      {!completed && (
        <div role="status" className={`sticky top-0 z-30 flex items-center justify-center gap-2 px-3 py-2 text-sm font-semibold border-b ${integrity.breaks ? 'bg-amber-950 text-amber-200 border-amber-700' : 'bg-slate-950 text-emerald-300 border-slate-700'}`}>
          <Shield size={16} /> Exam integrity active · {integrity.breaks}/{MAX_EXAM_FOCUS_BREAKS} interruptions
        </div>
      )}
      <div ref={content} aria-hidden={paused || undefined} style={paused ? { visibility: 'hidden', pointerEvents: 'none' } : undefined}>
        {children}
      </div>
      {paused && (
        <div role="alert" className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-950 p-4">
          <div className="max-w-md rounded-xl border border-amber-500/50 bg-slate-900 p-6 text-white space-y-3">
            <AlertTriangle size={32} className="text-amber-400" />
            <h2 className="text-xl font-bold">Exam paused</h2>
            <p>Return to this window to resume. {MAX_EXAM_FOCUS_BREAKS - integrity.breaks} interruption(s) remaining before the attempt ends.</p>
            {back}
          </div>
        </div>
      )}
    </>
  );
}
