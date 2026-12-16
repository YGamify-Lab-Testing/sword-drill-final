import React,{useState} from 'react';
import {Mic,ChevronRight} from 'lucide-react';
import OralRecitation from './OralRecitation';
import {personalVerseKey} from '../services/personalVerseReview';
import {passageKey,studyChunks} from '../services/passageStudy';

export function getRecitationTargets(userData={}){
 const targets=new Map();
 const add=(target)=>{if(target.text?.trim()&&target.translation&&target.translation!=='KJV_STRONGS')targets.set(target.id,target);};
 (userData.personalMemoryVerses||[]).forEach(v=>add({id:'verse:'+personalVerseKey(v),reference:v.reference,translation:v.translation,text:v.text}));
 (userData.personalStudyPassages||[]).forEach(p=>{
  if(!p.verses?.length)return;
  const id='passage:'+passageKey(p);
  add({id,reference:p.reference,translation:p.translation,text:p.verses.map(v=>v.text).join(' ')});
  if(p.verses.length>4)studyChunks(p).forEach((rows,i)=>add({id:id+':chunk:'+i,reference:p.book+' '+p.chapter+':'+rows[0].verse+'–'+rows[rows.length-1].verse,translation:p.translation,text:rows.map(v=>v.text).join(' '),section:true}));
 });
 return [...targets.values()];
}
export default function RecitationCenter({userData,onSave}){
 const [expanded,setExpanded]=useState(false),[selected,setSelected]=useState(''),[active,setActive]=useState(null);
 const [translationChoice,setTranslationChoice]=useState(null);
 const targets=getRecitationTargets(userData);
 const preferred=String(userData.selectedTranslation||'ESV').toUpperCase();
 const translations=[...new Set([preferred,...targets.map(t=>t.translation)])].sort();
 const translation=translationChoice&&translations.includes(translationChoice)?translationChoice:preferred;
 const available=targets.filter(t=>t.translation===translation);
 const target=available.find(t=>t.id===selected);
 const live=targets.find(t=>t.id===active);
 return <section className="rounded-xl border border-slate-600 bg-slate-800/60 p-3 space-y-3">
  <button type="button" onClick={()=>{setExpanded(v=>!v);setActive(null);}} aria-expanded={expanded} className="flex items-center gap-2 w-full min-h-[44px] text-left"><Mic size={22} className="text-cyan-300"/><span className="font-bold text-cyan-200 flex-1">Oral Scripture Recitation</span><ChevronRight size={18} className={expanded?'rotate-90':''}/></button>
  {expanded&&(live?<OralRecitation key={live.id} target={live} onBack={()=>setActive(null)} onSave={onSave} progress={userData.personalRecitationProgress?.[live.id]||{}}/>:<>
    <p className="text-sm text-slate-300">Practice aloud using your chosen translation. Answers are graded against the exact saved version, not a different translation.</p>
    <label className="block text-sm">Bible translation<select value={translation} onChange={e=>{setTranslationChoice(e.target.value);setSelected('');setActive(null);}} className="block w-full min-h-[44px] bg-slate-900 border border-slate-600 rounded p-2 mt-1 text-white">{translations.map(t=><option key={t} value={t}>{t}{t===preferred?' (app preference)':''}</option>)}</select></label>
    <p className="text-xs text-slate-400">Includes the app preference and versions already in your saved library. Only saved text in the selected translation is used. Scores are tracked separately for each translation.</p>
    {available.length?<><label className="block text-sm">Select scripture<select value={target?selected:''} onChange={e=>setSelected(e.target.value)} className="block w-full min-h-[44px] bg-slate-900 border border-slate-600 rounded p-2 mt-1 text-white"><option value="">Choose scripture</option>{available.map(t=><option key={t.id} value={t.id}>{t.reference} · {t.translation}{t.section?' (section)':''}</option>)}</select></label><button type="button" disabled={!target} onClick={()=>setActive(selected)} className="w-full bg-cyan-700 rounded min-h-[44px] font-bold disabled:opacity-40">Open {translation} recitation</button></>:<p role="status" className="text-sm text-amber-300">No saved scriptures in {translation}. Save a verse or passage in that version when available, or select another saved translation above.</p>}
  </>)}
 </section>;
}
