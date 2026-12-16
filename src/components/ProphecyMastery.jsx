import React,{useState,useRef} from 'react';
import {PROPHECY_STAGES} from '../data/christologicalProphecies';
import {buildSession,masteryStats,answerCorrect} from '../services/prophecyMastery';
const btn='min-h-[44px] rounded-lg bg-slate-700 px-3 py-2 text-sm font-semibold disabled:opacity-50';
const labels={match:'Prophecy → fulfillment',identify:'Identify the prophecy',evidence:'Classify the evidence',chronology:'Reconstruct the sequence',exam:'Adaptive examination',review:'Due mastery review'};
const uid=()=>window.crypto?.randomUUID?.()||'prophecy-'+Date.now()+'-'+Math.random().toString(36).slice(2);
export default function ProphecyMastery({progress={},onRecord,onReference,syncStatus}){
 const [mode,setMode]=useState('match'),[stage,setStage]=useState('all'),[session,setSession]=useState(null),[index,setIndex]=useState(0),[selected,setSelected]=useState(''),[order,setOrder]=useState([]),[results,setResults]=useState([]),[done,setDone]=useState(false),[showDetails,setShowDetails]=useState(false),[notice,setNotice]=useState('');
 const guard=useRef(false);
 const stats=masteryStats(progress);
 const start=()=>{
 const questions=buildSession(mode,progress,stage,mode==='exam'?20:10);
 if(!questions.length){setNotice('No studies due in this category. Choose another challenge or return when reviews are due.');return;}
 setSession({id:uid(),mode,questions});setIndex(0);setSelected('');setOrder([]);setResults([]);setDone(false);setNotice('');guard.current=false;
 };
 const question=session?.questions[index],answered=results.length>index;
 const record=(op)=>{if(onRecord(op)===false)setNotice('Device storage could not confirm the save. Keep the app open and check sync status.');};
 const submit=()=>{
 if(!question||answered||guard.current)return;
 if(question.skill==='chronology'?order.length!==question.options.length:!selected)return;
 guard.current=true;
 const correct=answerCorrect(question,question.skill==='chronology'?order:selected);
 const next=[...results,{question,correct,response:question.skill==='chronology'?[...order]:selected}];
 setResults(next);
 record({type:question.skill==='chronology'?'chronology':'answer',id:question.id,skill:question.skill,correct,at:Date.now(),attemptId:session.id+':'+index});
 };
 const advance=()=>{
 if(!answered)return;
 if(index+1>=session.questions.length){
 if(session.mode==='exam')record({type:'exam',correct:results.filter(r=>r.correct).length,total:results.length,at:Date.now(),attemptId:session.id+':exam'});
 setDone(true);return;
 }
 setIndex(i=>i+1);setSelected('');setOrder([]);guard.current=false;
 };
 const exit=()=>{if(!done&&results.length<session.questions.length&&!window.confirm('End this session? Answered questions remain saved; unfinished exams do not count.'))return;setSession(null);setNotice('');};
 const refs=(p)=><div className="flex flex-wrap gap-2">{[...new Set([...p.ot,...p.nt])].map(r=><button key={r} className={btn} onClick={()=>onReference(r)}>{r}</button>)}</div>;
 return <section className="rounded-xl bg-slate-900/70 border border-amber-700 p-3 space-y-3">
 <h3 className="font-bold text-lg text-amber-300">Christological Prophecy Mastery</h3>
 <p className="text-xs text-slate-300">Practice the collection’s 36 studies. Evidence questions assess the editorial classifications, not a person's faith. Scripture references are translation-independent.</p>
 {notice&&<p role="status" className="text-amber-300 text-sm">{notice}</p>}
 {!session&&<>
 <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">{[[stats.mastered+'/'+stats.total,'Mastered'],[stats.due,'Due now'],[stats.accuracy===null?'—':stats.accuracy+'%','Answer accuracy'],[progress.exam?.attempts?progress.exam.best+'%':'—','Best exam']].map(([v,l])=><div className="bg-slate-800 rounded p-2" key={l}><p className="text-xl font-bold text-cyan-300">{v}</p><p className="text-xs">{l}</p></div>)}</div>
 <p className="text-xs text-slate-400">Mastery requires spaced review stage 4 or higher and a correct answer in each of the three study skills. Incorrect answers reset the schedule. Sync: {syncStatus||'local'}</p>
 <label className="block text-sm">Challenge type<select className="block w-full bg-slate-800 rounded p-3 mt-1" value={mode} onChange={e=>setMode(e.target.value)}>{Object.entries(labels).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>
 <label className="block text-sm">Life stage<select disabled={mode==='chronology'} className="block w-full bg-slate-800 rounded p-3 mt-1 disabled:opacity-50" value={stage} onChange={e=>setStage(e.target.value)}><option value="all">All stages</option>{PROPHECY_STAGES.map(s=><option key={s}>{s}</option>)}</select></label>
 <p className="text-xs text-slate-400">{mode==='exam'?'Up to 20 questions, selected by due status and mastery. Feedback at the end. Practice assessment; not an Academy credential.':mode==='chronology'?'Five rounds; order broad life stages rather than disputed exact dates.':'Up to ten questions, with explanations after each answer.'}</p>
 <button className={btn+' w-full bg-amber-700'} onClick={start}>Start {labels[mode]}</button>
 <button className={btn} onClick={()=>setShowDetails(v=>!v)}>{showDetails?'Hide':'View'} detailed mastery</button>
 {showDetails&&<div className="space-y-2">{stats.rows.map(({study,record,mastered,due})=><div key={study.id} className="rounded bg-slate-800 p-2"><p className="font-semibold text-sm">{study.title}</p><p className="text-xs text-slate-300">{mastered?'Mastered':record.attempts?'Learning':'Not practiced'} · {due?'Due now':'Next review '+new Date(record.nextAt).toLocaleDateString()} · Stage {record.stage||0}/6</p><p className="text-xs">Match {record.skills?.match?.correct||0}/{record.skills?.match?.attempts||0} · Identify {record.skills?.identify?.correct||0}/{record.skills?.identify?.attempts||0} · Evidence {record.skills?.evidence?.correct||0}/{record.skills?.evidence?.attempts||0}</p></div>)}<p className="text-sm">Chronology: {progress.chronology?.correct||0}/{progress.chronology?.attempts||0} correct rounds</p><p className="text-sm">Exams: {progress.exam?.attempts||0} completed{progress.exam?.attempts?' · Last '+progress.exam.last+'%':''}</p></div>}
 </>}
 {session&&!done&&question&&<>
 <div className="flex justify-between items-center gap-2"><p className="text-sm">{labels[session.mode]} · {index+1}/{session.questions.length}</p><button className={btn} onClick={exit}>Exit</button></div>
 <div className="h-2 bg-slate-700 rounded"><div className="h-full bg-cyan-500 rounded" style={{width:100*results.length/session.questions.length+'%'}}/></div>
 <p className="font-bold">{question.prompt}</p><p className="text-cyan-200 text-sm">{question.clue}</p>
 {question.skill==='chronology'?<><div className="space-y-2">{order.map((id,i)=><button key={id} disabled={answered} className={btn+' w-full text-left bg-cyan-900'} onClick={()=>setOrder(o=>o.filter(x=>x!==id))}>{i+1}. {question.options.find(x=>x.id===id)?.title}</button>)}</div><div className="grid gap-2">{question.options.filter(x=>!order.includes(x.id)).map(x=><button key={x.id} disabled={answered} className={btn+' text-left'} onClick={()=>setOrder(o=>[...o,x.id])}>{x.title}</button>)}</div><p className="text-xs text-slate-400">Tap an item to add it; tap a placed item to remove it.</p></>:<div className="grid gap-2">{question.options.map(o=><button key={o} disabled={answered} aria-pressed={selected===o} className={btn+' text-left '+(answered&&session.mode!=='exam'&&o===question.answer?'bg-emerald-800':selected===o?'bg-cyan-800':'')} onClick={()=>setSelected(o)}>{o}</button>)}</div>}
 {!answered?<button className={btn+' w-full bg-cyan-700'} disabled={question.skill==='chronology'?order.length!==question.options.length:!selected} onClick={submit}>Check answer</button>:<>{session.mode==='exam'?<p role="status" className="text-cyan-300">Answer recorded. Feedback appears at the end.</p>:<><p role="status" className={results[index].correct?'text-emerald-300 font-bold':'text-amber-300 font-bold'}>{results[index].correct?'Correct':'Review the correct answer'}</p>{question.study?<><p className="text-sm">Answer: {question.answer}</p><p className="text-xs text-amber-300">{question.study.kind}</p><p className="text-sm">{question.study.explanation}</p><p className="text-sm text-slate-300">{question.study.context}</p>{refs(question.study)}</>:<ol className="text-sm space-y-1">{question.studies.map(p=><li key={p.id}>{p.stage}: {p.title}</li>)}</ol>}</>}<button className={btn+' w-full bg-cyan-700'} onClick={advance}>{index+1===session.questions.length?'View results':'Next question'}</button></>}
 </>}
 {done&&session&&<><p className="text-2xl font-bold text-cyan-300">{Math.round(100*results.filter(r=>r.correct).length/results.length)}%</p><p>{results.filter(r=>r.correct).length}/{results.length} correct</p>{session.mode==='exam'&&<p className="text-sm text-slate-300">Practice exam {results.filter(r=>r.correct).length/results.length>=0.8?'passed (80% target)':'below the 80% target'}. No academic credit awarded.</p>}<h4 className="font-bold">Review missed answers</h4>{results.filter(r=>!r.correct).map((r,i)=><div key={i} className="bg-slate-800 rounded p-3 space-y-1"><p className="text-sm">{r.question.clue}</p><p className="text-xs">Correct: {Array.isArray(r.question.answer)?r.question.studies.map(p=>p.title).join(' → '):r.question.answer}</p>{r.question.study&&<><p className="text-sm">{r.question.study.explanation}</p><p className="text-xs text-slate-300">{r.question.study.context}</p>{refs(r.question.study)}</>}</div>)}<button className={btn+' w-full bg-cyan-700'} onClick={exit}>Return to mastery dashboard</button></>}
 </section>;
}
