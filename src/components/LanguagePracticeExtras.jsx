
import React,{useState,useEffect,useRef} from 'react';
import { vocabularyForLanguage, removeVocabulary } from '../services/languageVocabulary';
import {useLanguageProfile} from '../services/languageProfile';
const button='px-3 py-2 rounded-lg bg-slate-700 text-white font-semibold disabled:opacity-40';
export function SavedVocabulary({userId,languageId}){
 const cloud=useLanguageProfile(userId);
 const rows=vocabularyForLanguage(userId,languageId);
 const [index,setIndex]=useState(0),[revealed,setRevealed]=useState(false);
 useEffect(()=>{setIndex(0);setRevealed(false);},[userId,languageId]);
 if(!rows.length)return null;
 const card=rows[index%rows.length];
 const next=()=>{setIndex(i=>(i+1)%rows.length);setRevealed(false);};
 return <section className="rounded-xl bg-slate-800 border border-emerald-600/40 p-4 space-y-3">
 <div className="flex justify-between gap-2"><h3 className="font-bold text-emerald-300">Bible Reader vocabulary</h3><span className="text-xs text-slate-400">{index%rows.length+1}/{rows.length}</span></div>
 <p className="text-xs text-slate-400">Recall the dictionary gloss, then flip the card. {cloud.signedIn ? 'Saved words sync across signed-in devices.' : 'Guest words are saved on this device.'}</p>
 <button className="w-full min-h-[100px] rounded-xl bg-slate-900 p-3 text-white" onClick={()=>setRevealed(r=>!r)}><span dir="auto" className="block text-3xl font-serif">{card.lemma}</span><span className="block text-xs mt-2 text-slate-400">{card.code} · {revealed?'Tap to hide':'Tap to reveal'}</span>{revealed&&<span className="block mt-3 text-sm">{card.translit} — {card.definition}</span>}</button>
 <div className="flex gap-2"><button className={button+' flex-1'} onClick={next}>Next word</button><button className={button} onClick={()=>{if(removeVocabulary(userId,card.code)){setIndex(0);setRevealed(false);}}}>Remove</button></div>
 </section>;
}
const alphabets={
 greek:'ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩαβγδεζηθικλμνξοπρστυφχψως',
 hebrew:'אבגדהוזחטיכלמנסעפצקרשתךםןףץ',
 paleo:'𐤀𐤁𐤂𐤃𐤄𐤅𐤆𐤇𐤈𐤉𐤊𐤋𐤌𐤍𐤎𐤏𐤐𐤑𐤒𐤓𐤔𐤕',
 amharic:'ሀሁሂሃሄህሆለሉሊላሌልሎመሙሚማሜምሞሰሱሲሳሴስሶ'
};
function scriptFor(id){return /greek/i.test(id)?'greek':id==='paleoHebrew'?'paleo':id==='amharic'?'amharic':/hebrew|aramaic/i.test(id)?'hebrew':null;}
export function TracePractice({languageId}){
 const [open,setOpen]=useState(false),[index,setIndex]=useState(0),[paths,setPaths]=useState([]),[guide,setGuide]=useState(true);
 const active=useRef(null),svg=useRef(null);
 const chars=Array.from(alphabets[scriptFor(languageId)]||'');
 const char=chars[index%chars.length];
 const reset=()=>{active.current=null;setPaths([]);};
 const point=e=>{const r=svg.current.getBoundingClientRect();return [Math.max(0,Math.min(240,(e.clientX-r.left)/r.width*240)),Math.max(0,Math.min(240,(e.clientY-r.top)/r.height*240))];};
 const start=e=>{if(active.current!==null)return;e.preventDefault();const p=point(e);active.current=e.pointerId;e.currentTarget.setPointerCapture(e.pointerId);setPaths(prev=>[...prev,[p]]);};
 const move=e=>{if(active.current!==e.pointerId)return;const p=point(e);setPaths(prev=>prev.length?[...prev.slice(0,-1),[...prev[prev.length-1],p]]:prev);};
 const stop=e=>{if(active.current===e.pointerId)active.current=null;};
 if(!chars.length)return null;
 return <section className="rounded-xl p-4 border border-sky-600/40 bg-slate-800 space-y-3"><button className="w-full flex justify-between text-left font-bold text-sky-300" aria-expanded={open} onClick={()=>{setOpen(v=>!v);reset();}}>Letter tracing <span>{open?'−':'+'}</span></button>
 {open&&<><p className="text-xs text-slate-400">Trace the displayed letter with a finger or mouse. Use the guide to compare your shape. This is visual practice, not automatic handwriting or stroke-order grading.</p>
 <div className="flex justify-between items-center"><button className={button} onClick={()=>{setIndex(i=>(i+chars.length-1)%chars.length);reset();}}>Previous</button><span className="text-xl font-serif">{char} · {index%chars.length+1}/{chars.length}</span><button className={button} onClick={()=>{setIndex(i=>(i+1)%chars.length);reset();}}>Next</button></div>
 <div className="max-w-[320px] mx-auto"><svg ref={svg} viewBox="0 0 240 240" aria-label={'Trace '+char} onPointerDown={start} onPointerMove={move} onPointerUp={stop} onPointerCancel={stop} onLostPointerCapture={stop} style={{touchAction:'none',width:'100%',aspectRatio:'1'}} className="bg-slate-950 rounded-xl border border-slate-600 select-none"><path d="M0 120H240 M120 0V240" stroke="#334155" strokeDasharray="4 5"/>{guide&&<text x="120" y="165" textAnchor="middle" fontFamily="serif" fontSize="155" fill="#475569">{char}</text>}{paths.map((p,i)=><g key={i}>{p.length===1?<circle cx={p[0][0]} cy={p[0][1]} r="3.5" fill="#38bdf8"/>:<polyline points={p.map(x=>x.join(',')).join(' ')} fill="none" stroke="#38bdf8" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round"/>}</g>)}</svg></div>
 <div className="flex gap-2 flex-wrap"><button className={button} onClick={()=>setGuide(v=>!v)}>{guide?'Hide guide':'Show guide'}</button><button className={button} onClick={()=>setPaths(p=>p.slice(0,-1))} disabled={!paths.length}>Undo</button><button className={button} onClick={reset}>Clear</button></div></>}
 </section>;
}
export function PronunciationPractice({languageId}){
 const [open,setOpen]=useState(false),[status,setStatus]=useState(''),[recording,setRecording]=useState(false),[url,setUrl]=useState(''),[sampleIndex,setSampleIndex]=useState(0),[heard,setHeard]=useState(false),[answer,setAnswer]=useState(''),[listening,setListening]=useState(false),[pending,setPending]=useState(false);
 const recorder=useRef(null),stream=useRef(null),timer=useRef(null),alive=useRef(true),blobUrl=useRef(''),request=useRef(0),playing=useRef(false);
 const samples=languageId==='amharic'?[['ሰላም','peace'],['ውሃ','water'],['መጽሐፍ','book']]:/greek/i.test(languageId)?[['λόγος','word'],['φῶς','light'],['ἀγάπη','love']]:languageId==='aramaic'?[['מַלְכָּא','king'],['רָזִין','mysteries'],['דִּי','of / that']]:languageId==='paleoHebrew'?[['𐤌𐤋𐤊','king'],['𐤁𐤉𐤕','house'],['𐤀𐤅𐤓','light']]:[['מֶלֶךְ','king'],['בַּיִת','house'],['אוֹר','light']];
 const current=samples[sampleIndex%samples.length];
 const stop=()=>{request.current++;setPending(false);if(timer.current){clearTimeout(timer.current);timer.current=null;}if(recorder.current?.state==='recording')recorder.current.stop();stream.current?.getTracks().forEach(t=>t.stop());stream.current=null;setRecording(false);};
 useEffect(()=>{alive.current=true;return()=>{alive.current=false;clearTimeout(timer.current);if(recorder.current?.state==='recording')recorder.current.stop();stream.current?.getTracks().forEach(t=>t.stop());if(blobUrl.current)URL.revokeObjectURL(blobUrl.current);if(typeof window!=='undefined')window.speechSynthesis?.cancel();};},[]);
 const start=async()=>{if(!navigator.mediaDevices?.getUserMedia||typeof MediaRecorder==='undefined'){setStatus('Microphone recording is unavailable in this browser.');return;}if(pending||recording)return;const token=++request.current;setPending(true);try{setStatus('Requesting microphone permission…');const media=await navigator.mediaDevices.getUserMedia({audio:true});if(!alive.current||token!==request.current){media.getTracks().forEach(t=>t.stop());return;}setPending(false);stream.current=media;const rec=new MediaRecorder(media),chunks=[];recorder.current=rec;rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};rec.onstop=()=>{if(!alive.current)return;if(blobUrl.current)URL.revokeObjectURL(blobUrl.current);if(chunks.length){blobUrl.current=URL.createObjectURL(new Blob(chunks,{type:rec.mimeType||chunks[0].type}));setUrl(blobUrl.current);}setStatus(chunks.length?'Recording ready for playback.':'No audio captured.');};rec.start();setRecording(true);setStatus('Recording locally…');timer.current=setTimeout(stop,15000);}catch(e){if(!alive.current||token!==request.current)return;setPending(false);stream.current?.getTracks().forEach(t=>t.stop());stream.current=null;setRecording(false);setStatus('Microphone permission or recording unavailable.');}};
 const speak=()=>{if(languageId!=='amharic'||playing.current)return;const synth=window.speechSynthesis;if(!synth||typeof SpeechSynthesisUtterance==='undefined'){setStatus('Speech playback unavailable.');return;}const voice=synth.getVoices().find(v=>/^am(?:-|_|$)/i.test(v.lang));if(!voice){setStatus('No Amharic voice is installed on this device.');return;}setListening(true);setHeard(false);setAnswer('');playing.current=true;const u=new SpeechSynthesisUtterance(current[0]);u.voice=voice;u.lang=voice.lang;u.onend=()=>{playing.current=false;if(alive.current){setHeard(true);setStatus('Choose what you heard.');}};u.onerror=()=>{playing.current=false;if(alive.current){setListening(false);setStatus('Speech playback failed.');}};synth.cancel();synth.speak(u);};
 return <section className="rounded-xl p-4 border border-violet-600/40 bg-slate-800 space-y-3"><button className="w-full flex justify-between text-left font-bold text-violet-300" aria-expanded={open} onClick={()=>{if(open){stop();window.speechSynthesis?.cancel();playing.current=false;setListening(false);setHeard(false);setAnswer('');}setOpen(v=>!v);}}>Pronunciation &amp; listening practice <span>{open?'−':'+'}</span></button>
 {open&&<><p className="text-xs text-slate-400">Record and replay your own voice. No audio is uploaded. Automated accent grading is not available. Ancient-language reference audio requires a verified pronunciation tradition.</p>
 <div className="text-center bg-slate-900 rounded-lg p-3">{listening&&!answer?<p className="text-slate-300">Listen and identify the word.</p>:<><span dir="auto" className="text-3xl font-serif">{current[0]}</span><p className="text-sm text-slate-400">{current[1]}</p></>}</div>
 <div className="flex gap-2 flex-wrap"><button disabled={recording||pending||listening} className={button} onClick={start}>Record (15 seconds max)</button><button disabled={!recording} className={button} onClick={stop}>Stop</button><button disabled={recording||pending} className={button} onClick={()=>{window.speechSynthesis?.cancel();playing.current=false;if(blobUrl.current){URL.revokeObjectURL(blobUrl.current);blobUrl.current='';}setUrl('');setSampleIndex(i=>i+1);setListening(false);setHeard(false);setAnswer('');setStatus('');}}>Next sample</button></div>
 {url&&<audio controls src={url} className="w-full"/>}
 {languageId==='amharic'&&<><p className="text-xs text-slate-400">Optional modern Amharic device voice (synthetic, not a verified human recording).</p><button className={button} disabled={recording||pending||(listening&&!heard)} onClick={speak}>Play sample</button>{heard&&<div className="space-y-2"><p>Choose the English meaning:</p>{samples.map(x=><button key={x[1]} className={button+' mr-2'} onClick={()=>setAnswer(x[1])}>{x[1]}</button>)}{answer&&<p role="status">{answer===current[1]?'Correct!':'Not quite. Correct meaning: '+current[1]}</p>}</div>}</>}
 {status&&<p role="status" className="text-sm text-slate-300">{status}</p>}</>}
 </section>;
}
