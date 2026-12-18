import React,{useState} from "react";
import {corpusCatalog,corpusCompare,corpusBiasReview,CORPUS_SCOPE} from "../features/sharp/engine/reasoning/scholarlyCorpus";
const field="w-full rounded bg-slate-900 border border-slate-600 p-2 text-white",btn="min-h-[44px] rounded bg-slate-700 px-3 py-2 text-sm font-semibold disabled:opacity-50";
const catalog=corpusCatalog();
export default function SharpScholarlyCorpus({run,disabled,onReference,stageDraft}){
 const [selected,setSelected]=useState(catalog[0].id),[other,setOther]=useState("rom-election"),[ref,setRef]=useState("Romans 9:22"),[lookup,setLookup]=useState(null),[checks,setChecks]=useState({}),[audit,setAudit]=useState(null);
 const r=catalog.find(x=>x.id===selected),comparison=corpusCompare(selected,other),review=corpusBiasReview(selected);
 const inspect=async()=>{const a=await run("scholarlyCorpusCheck",{id:selected});if(a?.corpusCheck)setChecks(c=>({...c,[selected]:a.corpusCheck}));};
 const meta=checks[selected];
 return <details className="border border-slate-700 rounded p-2 space-y-2"><summary className="font-semibold">Scholarly research corpus · 12W</summary>
 <p className="text-xs">{CORPUS_SCOPE}</p>
 <p className="text-xs">{catalog.length} sources · {new Set(catalog.map(x=>x.venue)).size} journals · {new Set(catalog.map(x=>x.kind)).size} evidence categories</p>
 <label className="block text-sm">Publication<select className={field} value={selected} onChange={e=>setSelected(e.target.value)}>{catalog.map(x=><option key={x.id} value={x.id}>{x.author} ({x.year}) · {x.title}</option>)}</select></label>
 <article className="space-y-1 rounded border border-slate-600 p-2">
 <p className="font-semibold">{r.title}</p><p className="text-xs">{r.author} · {r.year} · {r.venue}</p><p>{r.statement}</p>
 <p className="text-xs">Locator: {r.locator} · {r.kind} · {r.method}</p>
 <p className="text-xs">Publisher checked: {r.checked}. {r.rights}. Notes are original paraphrases; no article text imported.</p>
 <a className="text-xs underline text-cyan-300" href={r.publisherURL} target="_blank" rel="noreferrer">Read publication</a>{r.license&&<a className="block text-xs underline text-cyan-300" href={r.license} target="_blank" rel="noreferrer">CC BY license</a>}
 <p className="text-xs text-amber-200">Limit: {review.limitation}</p>
 <details><summary className="text-sm">Interpretation and bias review questions</summary>{review.questions.map(q=><p className="text-xs" key={q}>• {q}</p>)}<p className="text-xs">{review.qualification}</p></details>
 <div className="flex flex-wrap gap-2"><button className={btn} disabled={disabled} onClick={inspect}>Check live DOI metadata</button><button className={btn} disabled={disabled||!r.doi||!meta?.eligible} onClick={()=>stageDraft(r)}>Stage for manual review</button></div>
 {meta&&<p role="status" className="text-xs text-amber-200">{meta.status} {meta.checked||""}. {meta.qualification}</p>}
 {!r.doi&&<p className="text-xs">No verified DOI; publisher link only. Cannot import into the DOI-gated ledger.</p>}
 </article>
 <label className="block text-sm">Compare with<select className={field} value={other} onChange={e=>setOther(e.target.value)}>{catalog.map(x=><option key={x.id} value={x.id}>{x.author} ({x.year})</option>)}</select></label>
 <article className="rounded bg-slate-800 p-2 space-y-1 text-xs"><p>{comparison.status}</p>{comparison.shared&&<><p>Shared exact anchors: {comparison.shared.join("; ")||"None"}</p><p>{comparison.left.author}: {comparison.left.statement}</p><p>{comparison.right.author}: {comparison.right.statement}</p>{comparison.contrast&&<p className="text-amber-200">{comparison.contrast}</p>}<p>{comparison.independence}</p></>}</article>
 <label className="block text-sm">Find research drafts for passage<input className={field} value={ref} maxLength={100} onChange={e=>{setRef(e.target.value);setLookup(null);}}/></label>
 <button className={btn} disabled={disabled||!ref.trim()} onClick={async()=>{const a=await run("scholarlyCorpusLookup",{reference:ref});setLookup(a?.corpusEvidence||null);}}>Lookup corpus</button>
 {lookup&&<div className="space-y-2"><p>{lookup.status}</p>{lookup.notes.map(n=><article className="rounded border border-slate-600 p-2" key={n.id}><p>{n.statement}</p><p className="text-xs">{n.author} · {n.year} · {n.locator}</p><button className={btn} onClick={()=>setSelected(n.id)}>Inspect source and limitations</button></article>)}{lookup.withheld.map(n=><p className="text-xs text-amber-200" key={n.id}>{n.reason}</p>)}{lookup.citations.map(v=><button key={v.id} className={btn} onClick={()=>onReference(v.reference)}>{v.reference}</button>)}<p className="text-xs">{lookup.qualification}</p></div>}
 <button className={btn} disabled={disabled} onClick={async()=>{const a=await run("phase12WAudit",{});setAudit(a?.phase12WAudit||null);}}>Run 12W audit</button>
 {audit&&<div><p>{audit.passed}/{audit.total} structural checks passed</p>{audit.reports.map(x=><p className="text-xs" key={x.stage}>{x.stage}: {x.passed}/{x.total}</p>)}</div>}
 </details>;
}
