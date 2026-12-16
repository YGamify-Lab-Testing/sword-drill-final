import React,{useState,useRef,useEffect} from 'react';
import {Mic,MicOff,ArrowLeft} from 'lucide-react';
import {gradeRecitation} from '../services/oralRecitation';
import {makeBlanks} from '../services/passageStudy';
const btn='min-h-[44px] rounded-lg px-3 py-2 font-semibold text-sm';
const join=(a,b)=>[a,b].filter(Boolean).join(' ').trim();
const modes=[['guided','Guided','Full text visible'],['assisted','Assisted','Selected words hidden'],['master','Master','No scripture text']];
export default function OralRecitation({target,onBack,onSave,progress={}}){
 const [mode,setMode]=useState('guided'),[phase,setPhase]=useState('idle'),[transcript,setTranscript]=useState(''),[interim,setInterim]=useState(''),[error,setError]=useState(''),[result,setResult]=useState(null),[saved,setSaved]=useState(false),[manual,setManual]=useState(false);
 const rec=useRef(null),finalText=useRef(''),live=useRef(''),timer=useRef(null),session=useRef(0),saveGuard=useRef(false);
 const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
 const supported=Boolean(Speech);
 const clearTimer=()=>{window.clearTimeout(timer.current);timer.current=null;};
 useEffect(()=>()=>{session.current++;window.clearTimeout(timer.current);if(rec.current){rec.current.onend=null;rec.current.onresult=null;rec.current.onerror=null;try{rec.current.abort();}catch(e){/* already stopped */}}},[]);
 const reset=()=>{session.current++;clearTimer();if(rec.current){try{rec.current.abort();}catch(e){/* already stopped */}}rec.current=null;finalText.current='';live.current='';setTranscript('');setInterim('');setError('');setPhase('idle');setResult(null);setSaved(false);setManual(false);saveGuard.current=false;};
 const start=()=>{
   if(!Speech||rec.current)return;
   clearTimer();setError('');setResult(null);setSaved(false);saveGuard.current=false;
   const prefix=finalText.current;const id=++session.current;const r=new Speech();rec.current=r;
   r.lang='en-US';r.continuous=true;r.interimResults=true;r.maxAlternatives=1;
   const current=()=>session.current===id;
   const finish=()=>{if(!current())return;clearTimer();rec.current=null;setPhase('review');setInterim('');live.current='';};
   r.onstart=()=>{if(current())setPhase('listening');};
   r.onresult=e=>{if(!current())return;let done='',pending='';for(let i=0;i<e.results.length;i++){const item=e.results[i];if(item.isFinal)done=join(done,item[0].transcript);else pending=join(pending,item[0].transcript);}finalText.current=join(prefix,done);live.current=pending;setTranscript(finalText.current);setInterim(pending);};
   r.onerror=e=>{if(!current())return;const messages={'not-allowed':'Microphone permission was denied. Allow access or use keyboard dictation.','audio-capture':'No microphone available.','network':'Speech service unavailable. Try again or use keyboard dictation.','no-speech':'No speech detected. Tap Resume to try again.'};setError(messages[e.error]||'Speech recognition interrupted. You can resume or use keyboard dictation.');finish();};
   r.onend=finish;
   setPhase('starting');
   try{r.start();timer.current=window.setTimeout(()=>{if(current()&&rec.current){setError('Microphone did not start. Try again or use keyboard dictation.');try{r.abort();}catch(e){}finish();}},8000);r.onstart=()=>{if(current()){clearTimer();setPhase('listening');}};}catch(e){setError('Unable to start microphone. Try keyboard dictation.');finish();}
 };
 const stop=()=>{const r=rec.current;if(!r)return;setPhase('stopping');clearTimer();try{r.stop();}catch(e){}timer.current=window.setTimeout(()=>{if(rec.current!==r)return;session.current++;try{r.abort();}catch(e){}rec.current=null;setPhase('review');setInterim('');live.current='';setError('Speech service stopped before confirming all words. Check the transcript or resume.');},3500);};
 const grade=()=>{const graded=gradeRecitation(target.text,transcript);if(!graded){setError('This passage or transcript is too long. Practice a smaller section.');return;}setResult(graded);setError('');};
 const save=()=>{if(saveGuard.current||!result)return;saveGuard.current=true;const ok=onSave({id:target.id,mode,accuracy:result.accuracy,attemptId:window.crypto?.randomUUID?.()||('oral-'+Date.now()+'-'+Math.random().toString(36).slice(2)),at:Date.now()});if(ok===false){saveGuard.current=false;setError('Unable to save this attempt. Try again.');return;}setSaved(true);};
 const busy=['starting','listening','stopping'].includes(phase);
 return <div className="rounded-xl border border-cyan-700 bg-slate-800 p-3 space-y-4">
 <button type="button" onClick={onBack} className={btn+' bg-slate-700 flex items-center gap-2'}><ArrowLeft size={16}/> Back</button>
 <h3 className="font-bold text-xl text-cyan-200 flex items-center gap-2"><Mic size={22}/> Oral Scripture Recitation</h3>
 <p className="text-sm text-slate-300">{target.reference} · {target.translation}</p>
 <div className="grid grid-cols-3 gap-1">{modes.map(([id,label,desc])=><button type="button" key={id} disabled={busy} aria-pressed={mode===id} onClick={()=>{reset();setMode(id);}} className={btn+' '+(mode===id?'bg-cyan-700':'bg-slate-700')}>{label}<span className="block text-[10px] font-normal">{desc}</span></button>)}</div>
 {progress[mode]&&<p className="text-xs text-slate-400">Best: {progress[mode].best}% · {progress[mode].attempts} confirmed attempts</p>}
 {!result&&<div className="rounded bg-slate-900 p-3 leading-relaxed">{mode==='guided'?target.text:mode==='assisted'?makeBlanks(target.text,2).map((w,i)=><span key={i} className={w.hidden?'text-cyan-400':''}>{w.hidden?'____':w.word}{' '}</span>):<p className="text-slate-400">Recite from memory. Scripture text is hidden.</p>}</div>}
 <p className="text-xs text-slate-400">Browser speech recognition may send audio to the browser provider. Sword Drill stores confirmed score summaries, not audio or transcripts. English recognition only.</p>
 {!supported&&<p className="text-amber-300 text-sm">Speech recognition is unavailable in this browser. Use your device keyboard microphone or type a transcript below.</p>}
 {supported&&!manual&&!result&&<div className="flex gap-2 flex-wrap">{busy?<button type="button" disabled={phase==='stopping'} onClick={stop} className={btn+' flex-1 bg-red-700 flex justify-center items-center gap-2'}><MicOff size={18}/>{phase==='stopping'?'Finishing…':'Stop recording'}</button>:<button type="button" onClick={start} className={btn+' flex-1 bg-cyan-700 flex items-center justify-center gap-2'}><Mic size={18}/>{transcript?'Resume recording':'Start recitation'}</button>}</div>}
 <p role="status" className="text-sm text-cyan-300">{phase==='starting'?'Connecting microphone…':phase==='listening'?'Listening — speak naturally.':phase==='stopping'?'Waiting for final words…':phase==='review'?'Recording ended. Check the transcript before grading.':''}</p>
 {error&&<p role="alert" className="text-sm text-amber-300">{error}</p>}
 {!result&&<><label className="block text-sm text-slate-300">Recognized transcript<textarea rows={4} className="block w-full mt-1 p-3 rounded bg-slate-900 border border-slate-600 text-white" readOnly={!manual&&supported} disabled={busy} value={join(transcript,interim)} onChange={e=>{setTranscript(e.target.value);finalText.current=e.target.value;}} placeholder="Spoken words will appear here."/></label>
 {!busy&&supported&&!manual&&<button type="button" onClick={()=>setManual(true)} className={btn+' bg-slate-700'}>Use keyboard dictation / edit transcript</button>}
 {!busy&&<button type="button" disabled={!transcript.trim()} onClick={grade} className={btn+' w-full bg-cyan-700 disabled:opacity-40'}>Grade transcript</button>}</>}
 {result&&<div className="space-y-3"><div className="text-3xl font-bold text-cyan-300">{result.accuracy}% accuracy</div><p className="text-xs text-slate-400">Word edit accuracy (extra words also count against the score). {manual||!supported?'Manual / edited transcript.':'Browser transcript; transcription mistakes may affect this score.'}</p>
 <div className="grid grid-cols-2 gap-2 text-sm">{[['Correct',result.correct,'text-emerald-300'],['Incorrect',result.substituted,'text-red-300'],['Omitted',result.omitted,'text-amber-300'],['Extra',result.extra,'text-orange-300']].map(([label,n,cls])=><div key={label} className={'p-2 bg-slate-900 rounded '+cls}>{label}: {n}</div>)}</div>
 {result.possibleMisplaced>0&&<p className="text-amber-300 text-sm">{result.possibleMisplaced} possible out-of-order words.</p>}
 <div className="flex flex-wrap gap-1.5 bg-slate-900 rounded p-3 text-sm leading-relaxed">{result.alignment.map((row,i)=><span key={i} className={row.kind==='correct'?'text-emerald-300':row.kind==='omitted'?'text-amber-300 underline':'text-red-300'} title={row.possibleMisplaced?'Possible misplaced word':row.kind}>{row.kind==='correct'?row.expected:row.kind==='omitted'?'[missing: '+row.expected+']':row.kind==='extra'?'[extra: '+row.spoken+']':row.spoken+' → '+row.expected}</span>)}</div>
 <p className="text-xs text-slate-400">Confirm only if the transcript reflects what you actually recited. Scores do not grant quiz points or advance spaced mastery.</p>
 <button type="button" disabled={saved} onClick={save} className={btn+' w-full bg-emerald-700 disabled:opacity-50'}>{saved?'Score saved':'Confirm & save score'}</button></div>}
 {!busy&&<button type="button" onClick={reset} className={btn+' bg-slate-700 w-full'}>Start over</button>}
 </div>;
}
