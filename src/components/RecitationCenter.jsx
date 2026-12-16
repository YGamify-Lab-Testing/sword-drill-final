import React,{useState} from 'react';
import {Mic,ChevronRight} from 'lucide-react';
import OralRecitation from './OralRecitation';
import {personalVerseKey} from '../services/personalVerseReview';
import {passageKey,studyChunks} from '../services/passageStudy';
export default function RecitationCenter({userData,onSave}){
 const [expanded,setExpanded]=useState(false),[selected,setSelected]=useState(''),[active,setActive]=useState(null);
 const targets=[];
 (userData.personalMemoryVerses||[]).forEach(v=>{if(v.text&&v.translation&&v.translation!=='KJV_STRONGS')targets.push({id:'verse:'+personalVerseKey(v),reference:v.reference,translation:v.translation,text:v.text});});
 (userData.personalStudyPassages||[]).forEach(p=>{
  const id='passage:'+passageKey(p);
  targets.push({id,reference:p.reference,translation:p.translation,text:p.verses.map(v=>v.text).join(' ')});
  if(p.verses.length>4)studyChunks(p).forEach((rows,i)=>targets.push({id:id+':chunk:'+i,reference:p.book+' '+p.chapter+':'+rows[0].verse+'–'+rows[rows.length-1].verse,translation:p.translation,text:rows.map(v=>v.text).join(' ')}));
 });
 const target=targets.find(t=>t.id===selected);
 const live=targets.find(t=>t.id===active);
 return <section className="rounded-xl border border-slate-600 bg-slate-800/60 p-3 space-y-3">
  <button type="button" onClick={()=>{setExpanded(v=>!v);setActive(null);}} aria-expanded={expanded} className="flex items-center gap-2 w-full min-h-[44px] text-left"><Mic size={22} className="text-cyan-300"/><span className="font-bold text-cyan-200 flex-1">Oral Scripture Recitation</span><ChevronRight size={18} className={expanded?'rotate-90':''}/></button>
  {expanded&&(live?<OralRecitation key={live.id} target={live} onBack={()=>setActive(null)} onSave={onSave} progress={userData.personalRecitationProgress?.[live.id]||{}}/>:<>
    <p className="text-sm text-slate-300">Practice aloud using a saved verse, passage or chapter section. Choose Guided, Assisted or Master mode after selecting scripture.</p>
    {targets.length?<><label className="block text-sm">Select scripture<select value={selected} onChange={e=>setSelected(e.target.value)} className="block w-full min-h-[44px] bg-slate-900 border border-slate-600 rounded p-2 mt-1 text-white"><option value="">Choose scripture</option>{targets.map(t=><option key={t.id} value={t.id}>{t.reference} · {t.translation}{t.id.includes(':chunk:')?' (section)':''}</option>)}</select></label><button type="button" disabled={!target} onClick={()=>setActive(selected)} className="w-full bg-cyan-700 rounded min-h-[44px] font-bold disabled:opacity-40">Open recitation</button></>:<p className="text-sm text-slate-400">Save a verse or passage in Bible Reader first.</p>}
  </>)}
 </section>;
}
