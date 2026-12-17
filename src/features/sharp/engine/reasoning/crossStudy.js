import {CROSS_STUDIES} from "../../data/crossStudies";
import {findEvidence,evidenceForReference} from "./historicalEvidence";
import {findIdentity} from "../../data/identityStudies";
import {findHistoricalStudy} from "../../data/historicalIntelligence";
import {sourceComparison} from "./sourceComparison";
import {retrieveCatalogRange} from "./catalogStudy";
const norm=v=>String(v??"").trim().toLowerCase().replace(/[–—]/g,"-").replace(/\s+/g," ").replace(/[?.!]+$/,"");
export function crossRoute(input){return norm(input).match(/^(?:cross study|cross-disciplinary study|investigate across disciplines)\s+(.+)$/)?.[1]??null;}
export function resolveCrossStudy(query){const q=norm(query);return CROSS_STUDIES.filter(s=>[s.id,s.title,...s.aliases].some(a=>norm(a)===q));}
export function buildCrossStudy(input,bible,parse){
 const query=crossRoute(input);if(query===null)return null;
 const result={title:"Cross-disciplinary investigation",status:"research leads",sections:[],missing:[],citations:[],suggestions:["Cross study Pilate","Cross study John 1:18","Cross study Nathan"]};
 const rows=resolveCrossStudy(query);let plan=rows.length===1?rows[0]:null;
 if(!plan){
  const m=query.match(/^([1-3]?\s*[a-z][a-z ]*)\s+(\d+):(\d+)(?:-(\d+))?$/i);
  const refs=m&&parse?parse(query):[];
  const valid=refs.length===1&&refs[0].verse===Number(m[3])&&refs[0].chapter===Number(m[2])&&(!refs[0].endChapter||refs[0].endChapter===refs[0].chapter)&&(!m[4]||refs[0].endVerse===Number(m[4]))&&(!m[4]||Number(m[4])-Number(m[3])<=79&&Number(m[4])>=Number(m[3]));
  if(valid){const r=refs[0],reference=r.book+" "+r.chapter+":"+r.verse+(m[4]?"-"+m[4]:"");plan={title:reference,refs:[reference],history:evidenceForReference(reference).map(x=>x.id),identity:[],variant:[],comparison:[],focus:"Exact reference lookup; shared passage anchors are research links, not entailment."};}
  else{result.status="insufficient evidence";result.missing.push("No unique reviewed study or valid single-chapter scripture reference matched. No conclusion inferred.");return result;}
 }
 result.title=plan.title;
 const map=new Map(),seen=new Set();
 const attach=refs=>{const available=[];for(const ref of refs){const verses=bible&&parse?retrieveCatalogRange(bible,ref,parse):null;if(!verses){result.missing.push("Scripture unavailable in selected edition: "+ref);continue;}available.push(ref);for(const v of verses)map.set(v.id,v);}return available;};
 const add=s=>{if(!seen.has(s.id)){seen.add(s.id);result.sections.push(s);}};
 add({id:"scripture",domain:"scripture",title:"Selected Bible context",observation:plan.refs.join("; "),limits:"The selected translation is a textual source, not independent external verification.",sources:[],refs:attach(plan.refs),independence:"biblical-text"});
 for(const id of plan.history){const matches=findEvidence(id);if(matches.length!==1){result.missing.push("Historical record not uniquely found: "+id);continue;}const r=matches[0];add({id:"history:"+r.id,domain:r.evidenceClass==="external material evidence"?"archaeology":"history",title:r.title,observation:r.observation,limits:r.limits,sources:[{label:r.source,url:r.url}],refs:attach(r.refs),independence:r.evidenceClass});}
 for(const name of plan.identity){const matches=findIdentity(name);if(matches.length!==1){result.missing.push("Identity comparison unavailable: "+name);continue;}const r=matches[0];add({id:"identity:"+r.name,domain:"identity / genealogy",title:r.name+" — distinct candidates",observation:r.a+" ("+r.ac+"); "+r.b+" ("+r.bc+")",limits:r.assessment,sources:[],refs:attach([...r.ar,...r.br]),independence:"biblical-text editorial comparison"});}
 for(const ref of plan.variant){const r=findHistoricalStudy("textual",ref);if(!r){result.missing.push("Textual study unavailable: "+ref);continue;}add({id:"variant:"+r.id,domain:"textual criticism",title:r.title,observation:r.observation,limits:r.limits,sources:[{label:r.source,url:r.url}],refs:attach(r.refs),independence:"reported textual evidence"});}
 for(const [mode,ref] of plan.comparison){const r=sourceComparison(mode+" "+ref);if(!r||r.lines[0]?.startsWith("No reviewed")){result.missing.push("Source comparison unavailable: "+ref);continue;}add({id:"comparison:"+mode+":"+ref,domain:"manuscript / edition comparison",title:r.title,observation:r.lines.join("\n"),limits:"Reported readings or selected excerpts; not a complete collation or an independent witness count.",sources:[],refs:attach([ref]),independence:"reported or edition-level textual evidence"});}
 result.focus=plan.focus;result.citations=[...map.values()].slice(0,80);result.missing=[...new Set(result.missing)];if(map.size>80)result.missing.push("Citation display capped at 80 verses; section references remain listed.");
 if(result.sections.length===1)result.missing.push("No cross-disciplinary evidence is indexed for this exact reference.");
 if(result.missing.length)result.status="partial evidence";
 result.sourceUrls=[...new Set(result.sections.flatMap(s=>s.sources.map(x=>x.url)))];return result;
}
export function crossStudyAnswer(input,bible,parse){const r=buildCrossStudy(input,bible,parse);if(!r)return null;return {text:[r.title,"Status: "+r.status,...r.sections.flatMap(s=>[s.domain+" — "+s.title,s.observation,"Evidence type: "+s.independence,"Limit: "+s.limits,...s.sources.map(x=>x.label+" — "+x.url)]),r.focus,...r.missing.map(x=>"Coverage limitation: "+x),"Shared references and repeated sources are not independent corroboration. No historical or theological verdict inferred."].filter(Boolean).join("\n\n"),citations:r.citations,suggestions:r.suggestions,research:r};}
export function runCrossAudit(){const cases=[];const check=(name,fn)=>{let pass=false;try{pass=!!fn()}catch{}cases.push({name,pass})};for(const s of CROSS_STUDIES){check(s.id+" exact",()=>resolveCrossStudy(s.id).length===1);check(s.id+" aliases",()=>s.aliases.every(a=>resolveCrossStudy(a).length===1));check(s.id+" history links",()=>s.history.every(id=>findEvidence(id).length===1));check(s.id+" identity links",()=>s.identity.every(n=>findIdentity(n).length===1));check(s.id+" comparison links",()=>s.comparison.every(([mode,ref])=>{const r=sourceComparison(mode+" "+ref);return r&&!r.lines[0].startsWith("No reviewed");}));check(s.id+" textual links",()=>s.variant.every(ref=>!!findHistoricalStudy("textual",ref)));check(s.id+" explicit limits",()=>s.focus.length>40);check(s.id+" missing edition",()=>buildCrossStudy("Cross study "+s.id).missing.length>0);}
check("ordinary question untouched",()=>crossRoute("Explain John 1:1")===null);check("unknown topic refused",()=>buildCrossStudy("Cross study Atlantis").status==="insufficient evidence");check("no witness vote",()=>crossStudyAnswer("Cross study John 1:18").text.includes("not independent corroboration"));check("no invented identity",()=>crossStudyAnswer("Cross study Nathan").text.includes("No conclusion about Nathan son of Jarha"));check("archaeology scoped",()=>buildCrossStudy("Cross study Pilate").sections.some(s=>s.domain==="archaeology"));check("sabbath not external proof",()=>buildCrossStudy("Cross study Sabbath").sections.some(s=>s.independence==="biblical testimony"));check("source URL dedup",()=>{const x=buildCrossStudy("Cross study Exile").sourceUrls;return x.length===new Set(x).size});check("no guessed citations",()=>buildCrossStudy("Cross study Pilate").citations.length===0);
return {total:cases.length,passed:cases.filter(c=>c.pass).length,cases,kind:"Curated plan resolution and evidence-scope checks; not independent historical validation."};}
