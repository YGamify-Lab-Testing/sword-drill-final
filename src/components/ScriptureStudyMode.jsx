import React,{useState,useRef} from 'react';
import {BookOpen,ArrowLeft,Check,ChevronRight,Trash2,Pencil} from 'lucide-react';
import {passageKey,studyChunks,passageStats,STUDY_STAGES,makeBlanks,recallMatches} from '../services/passageStudy';

const btn='min-h-[44px] px-3 py-2 rounded-lg font-semibold text-sm';
const box='rounded-xl border border-slate-600 bg-slate-800 p-3 space-y-3';
const shuffle=rows=>{const out=[...rows];for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}if(out.length>1&&out.every((v,i)=>v===rows[i]))out.push(out.shift());return out;};

function Challenge({passage,chunkIndex,stage,onResult,onBack}){
  const rows=chunkIndex===-1?passage.verses:studyChunks(passage)[chunkIndex];
  const [order]=useState(()=>stage===2?shuffle(rows):rows);
  const [picked,setPicked]=useState([]);
  const [answers,setAnswers]=useState({});
  const [result,setResult]=useState(null);
  const [reveal,setReveal]=useState(false);
  const submitted=useRef(false);
  const blanks=stage===1?rows.map(row=>makeBlanks(row.text)):[];
  const submit=()=>{
    if(submitted.current)return;
    let correct=true;
    if(stage===1)correct=blanks.every((words,i)=>words.every((w,j)=>!w.hidden||recallMatches(answers[i+'-'+j],w.word)));
    if(stage===2)correct=rows.every((row,i)=>picked[i]===row.verse);
    if(stage===3)correct=rows.every(row=>recallMatches(answers[row.verse],row.text));
    submitted.current=true;setResult(correct);onResult(correct);
  };
  const ready=stage===0||(stage===1&&blanks.every((words,i)=>words.every((w,j)=>!w.hidden||answers[i+'-'+j]?.trim())))||(stage===2&&picked.length===rows.length)||(stage===3&&rows.every(row=>answers[row.verse]?.trim()));
  return <div className={box}>
    <button type="button" onClick={onBack} className={btn+' bg-slate-700 flex items-center gap-2'}><ArrowLeft size={16}/> Passage overview</button>
    <h3 className="font-bold text-cyan-200">{passage.reference} · {passage.translation}</h3>
    <p className="text-sm text-slate-400">Verses {rows[0].verse}–{rows[rows.length-1].verse} · {chunkIndex===-1?'Full passage challenge':'Stage '+(stage+1)+'/4'}</p>
    <h4 className="font-semibold">{STUDY_STAGES[stage]}</h4>
    {stage===0&&rows.map(row=><p key={row.verse} className="leading-relaxed"><span className="text-cyan-300 text-sm mr-2">{row.verse}</span>{row.text}</p>)}
    {stage===1&&blanks.map((words,i)=><div key={rows[i].verse} className="flex flex-wrap items-baseline gap-1"><span className="text-cyan-300 text-sm">{rows[i].verse}</span>{words.map((w,j)=>w.hidden?<input key={j} aria-label={'Verse '+rows[i].verse+' missing word '+(j+1)} autoComplete="off" autoCapitalize="none" spellCheck={false} disabled={result!==null} value={answers[i+'-'+j]||''} onChange={e=>setAnswers(a=>({...a,[i+'-'+j]:e.target.value}))} className="w-28 max-w-full rounded px-2 py-2 bg-slate-900 border border-cyan-700 text-white"/>:<span key={j}>{w.word}</span>)}</div>)}
    {stage===2&&<><p className="text-sm text-slate-300">Tap each verse in the correct sequence.</p><div className="space-y-2">{picked.map((n,i)=><button type="button" disabled={result!==null} className="w-full text-left bg-cyan-900/50 p-3 rounded" key={n} onClick={()=>setPicked(p=>p.filter(v=>v!==n))}>{i+1}. {rows.find(r=>r.verse===n).text}</button>)}</div>{order.filter(r=>!picked.includes(r.verse)).map(r=><button type="button" disabled={result!==null} key={r.verse} onClick={()=>setPicked(p=>[...p,r.verse])} className="w-full text-left p-3 rounded bg-slate-700">{r.text}</button>)}{rows.length===1&&<p className="text-xs text-slate-400">Single-verse chunk: confirm the only verse.</p>}</>}
    {stage===3&&rows.map(row=><label key={row.verse} className="block space-y-1"><span className="text-sm text-cyan-300">Recall verse {row.verse}</span><textarea autoComplete="off" autoCapitalize="none" spellCheck={false} rows={3} disabled={result!==null} value={answers[row.verse]||''} onChange={e=>setAnswers(a=>({...a,[row.verse]:e.target.value}))} className="w-full bg-slate-900 rounded border border-slate-600 p-2 text-white" placeholder="Type the verse from memory"/></label>)}
    {result===null?<button type="button" disabled={!ready} onClick={submit} className={btn+' w-full bg-cyan-700 disabled:opacity-40'}>{stage===0?'Finish rehearsal':'Check answer'}</button>:<>
      <p role="status" className={result?'text-emerald-300':'text-amber-300'}>{result?'Stage completed!':'Not quite. Review the original and try again.'}</p>
      <button type="button" onClick={()=>setReveal(v=>!v)} className={btn+' bg-slate-700'}>{reveal?'Hide original':'View original'}</button>
      {reveal&&rows.map(row=><p key={row.verse} className="text-slate-200"><span className="text-cyan-300 mr-2">{row.verse}</span>{row.text}</p>)}
      <button type="button" onClick={onBack} className={btn+' w-full bg-cyan-700'}>Continue to overview</button>
    </>}
  </div>;
}

export default function ScriptureStudyMode({userData,onUpdateUserData,onPassageReview,onOpenReader,initiallyExpanded=false}){
  const [active,setActive]=useState(null);
  const [challenge,setChallenge]=useState(null);
  const [expanded,setExpanded]=useState(initiallyExpanded);
  const passages=userData.personalStudyPassages||[];
  const progress=userData.personalPassageProgress||{};
  const passage=passages.find(p=>passageKey(p)===active);
  const save=next=>onUpdateUserData({...userData,personalStudyPassages:next});
  const rename=p=>{const name=window.prompt('Name this passage',p.name);if(name?.trim())save(passages.map(v=>passageKey(v)===passageKey(p)?{...v,name:name.trim().slice(0,80)}:v));};
  const remove=p=>{if(window.confirm('Delete this study passage and its study progress? Individual saved verses remain.')){save(passages.filter(v=>passageKey(v)!==passageKey(p)));setActive(null);setChallenge(null);}};
  const launch=(chunk,stage)=>setChallenge({chunk,stage,id:window.crypto?.randomUUID?.()||('study-'+Date.now()+'-'+Math.random().toString(36).slice(2))});
  return <section className={box} aria-label="Scripture Study Mode">
    <button type="button" className="flex items-center gap-2 w-full text-left min-h-[44px]" aria-expanded={expanded} onClick={()=>setExpanded(v=>!v)}><BookOpen size={22} className="text-cyan-300"/><span className="font-bold text-cyan-200 flex-1">Scripture Study Mode</span><span className="text-sm text-slate-400">{passages.length} passages</span><ChevronRight size={18} className={expanded?'rotate-90':''}/></button>
    {expanded&&<>
      {!passage&&<><p className="text-sm text-slate-300">Memorize passages in four-verse chunks, then progressively reconstruct and recall each chunk.</p><button type="button" onClick={onOpenReader} className={btn+' bg-cyan-700 w-full'}>Choose passage in Bible Reader</button>
      {passages.map(p=>{const s=passageStats(p,progress);return <div key={passageKey(p)} className="p-3 rounded bg-slate-900 space-y-2"><div className="flex justify-between gap-2"><strong className="break-words">{p.name}</strong><span className="text-cyan-300">{s.percent}%</span></div><p className="text-xs text-slate-400">{p.reference} · {p.translation} · {p.verses.length} verses</p><div className="h-2 rounded bg-slate-700 overflow-hidden"><div className="h-full bg-cyan-400" style={{width:s.percent+'%'}}/></div><div className="flex flex-wrap gap-2"><button type="button" onClick={()=>{setActive(passageKey(p));setChallenge(null);}} className={btn+' flex-1 bg-cyan-700'}>Study passage</button><button type="button" aria-label="Rename passage" onClick={()=>rename(p)} className={btn+' bg-slate-700'}><Pencil size={17}/></button><button type="button" aria-label="Delete passage" onClick={()=>remove(p)} className={btn+' bg-red-900/60'}><Trash2 size={17}/></button></div></div>;})}
      </>}
      {passage&&!challenge&&<><button type="button" onClick={()=>setActive(null)} className={btn+' bg-slate-700 flex gap-2 items-center'}><ArrowLeft size={16}/> All passages</button><h3 className="font-bold">{passage.name}</h3><p className="text-sm text-slate-400">{passage.reference} · {passage.translation} · {passageStats(passage,progress).percent}% complete</p>
      {studyChunks(passage).map((rows,i)=>{const stage=Math.min(4,progress[active]?.stages?.[i]||0);return <div key={i} className="rounded bg-slate-900 p-3 space-y-2"><p className="font-semibold">Verses {rows[0].verse}–{rows[rows.length-1].verse}</p><p className="text-xs text-slate-400">{stage===4?'All four stages completed':STUDY_STAGES[stage]} · {stage}/4</p><button type="button" onClick={()=>launch(i,stage===4?3:stage)} className={btn+' bg-cyan-700 flex items-center gap-2'}>{stage===4?<Check size={16}/>:null}{stage===4?'Practice recall again':'Start next stage'}</button></div>;})}</>}
      {passage&&!challenge&&passageStats(passage,progress).mastered===studyChunks(passage).length&&<div className="rounded-xl border border-emerald-700 bg-slate-900 p-3 space-y-2"><h4 className="font-bold text-emerald-300">Full passage challenge</h4><p className="text-sm text-slate-300">Recall every verse in order, without the text. {progress[active]?.stages?.[-1]===4?'Completed — practice again anytime.':'Complete all verses in one session.'}</p><button type="button" onClick={()=>launch(-1,3)} className={btn+' bg-emerald-700 w-full'}>Recall entire passage</button></div>}
      {passage&&challenge&&<Challenge key={challenge.id} passage={passage} chunkIndex={challenge.chunk} stage={challenge.stage} onBack={()=>setChallenge(null)} onResult={correct=>onPassageReview({id:active,chunk:challenge.chunk,stage:challenge.stage,correct,attemptId:challenge.id,at:Date.now()})}/>}
      {passages.some(p=>p.translation==='ESV')&&<p className="text-xs text-slate-400">Scripture from the ESV® Bible, © 2001 by Crossway. All rights reserved. <a href="https://www.esv.org/" className="underline" target="_blank" rel="noreferrer">ESV.org</a></p>}
      <p className="text-xs text-slate-400">Study progress is separate from individual verse mastery and quiz points.</p>
    </>}
  </section>;
}
