import {SENSE_RECORDS} from "../../data/semanticSenses";
import {IDIOM_RECORDS} from "../../data/semanticIdioms";
import {findSense,findLemma,runSenseAudit} from "./semanticSenses";
import {compareSenses,lemmaProfile,runRelationshipAudit} from "./semanticRelationships";
import {findIdioms,runIdiomAudit} from "./semanticIdioms";
import {retrieveCatalogRange} from "./catalogStudy";
const examples=["Semantic sense John 1:1; G3056","Compare senses H3045; Genesis 4:1; Exodus 1:8","Biblical idiom sleep; John 11:11","Lemma profile G4561"];
const clean=s=>String(s??"").trim().replace(/[?.!]+$/,"").replace(/\s+/g," ");
export function routeSemantic(input){
 const q=clean(input);if(q.length>500)return null;
 const m=q.match(/^(semantic sense|compare senses|lemma profile|biblical idiom)\s+(.+)$/i);
 if(m)return {kind:m[1].toLowerCase(),parts:m[2].split(";").map(clean)};
 const n=q.match(/^what does (.+?) mean in ([1-3]?\s*[a-z][a-z ]*?\s+\d+:\d+)$/i);
 if(n){const idiom=findIdioms(n[1],n[2]);if(idiom.length)return {kind:"biblical idiom",parts:[n[1],n[2]]};if(findSense(n[2],n[1]).length)return {kind:"semantic sense",parts:[n[2],n[1]]};}
 return null;
}
export function semanticAnswer(input,bible,parse){
 const r=routeSemantic(input);if(!r)return null;
 const result={status:"indexed research notes",kind:r.kind,records:[],missing:[],qualification:"Curated contextual annotations; not a complete lexicon, automatic interpretation or doctrinal verdict."};let rows=[];
 const p=r.parts;const valid=p.every(Boolean);
 if(valid&&r.kind==="semantic sense"&&p.length===2)rows=findSense(p[0],p[1]);
 else if(valid&&r.kind==="lemma profile"&&p.length===1){const a=lemmaProfile(p[0]);rows=a.records;result.status=a.status;result.qualification=a.qualification;}
 else if(valid&&r.kind==="compare senses"&&p.length===3){const a=compareSenses(p[0],p[1],p[2]);rows=a.records;result.status=a.status;result.qualification=a.qualification;}
 else if(valid&&r.kind==="biblical idiom"&&(p.length===1||p.length===2)){rows=findIdioms(p[0],p[1]);if(rows.length>1)result.status="multiple indexed contexts; specify a passage";}
 else result.missing.push("Use the displayed command format; no word or passage has been inferred.");
 if(!rows.length){result.status="insufficient indexed evidence";result.missing.push("No matching contextual annotation. This does not show that a word or expression is absent from Scripture.");}
 const map=new Map();for(const row of rows){const verses=bible&&parse?retrieveCatalogRange(bible,row.context,parse):null;if(!verses){result.missing.push("Context not fully available in selected edition: "+row.context);continue;}result.records.push(row);for(const v of verses)map.set(v.id,v);}
 if(rows.length&&!result.records.length)result.status="context unavailable";
 if(result.records.length<rows.length&&result.records.length>0)result.status="partial context available";
 return {text:["Biblical semantic investigation","Status: "+result.status,...result.records.flatMap(x=>[x.reference+" — "+(x.lemma?x.lemma+" ("+x.code+", "+x.language+")":x.expression),"Contextual label: "+x.sense,x.observation,"Context: "+x.context,"Limit: "+x.limit]),...result.missing,result.qualification].join("\n\n"),citations:[...map.values()].slice(0,80),suggestions:examples,semantic:result};
}
export function runSemanticRoutingAudit(){const cases=[];const check=(name,f)=>{try{cases.push({name,pass:!!f()})}catch{cases.push({name,pass:false})}};
 for(const [q,k] of [[examples[0],"semantic sense"],[examples[1],"compare senses"],[examples[2],"biblical idiom"],[examples[3],"lemma profile"],["What does sleep mean in John 11:11?","biblical idiom"],["What does G3056 mean in John 1:1?","semantic sense"]])check("route "+q,()=>routeSemantic(q)?.kind===k);
 for(const q of ["Explain John 1:1","Cross study Nathan","Corpus morphology John 1:1","What does faith mean in Romans 5:1?"])check("preserve "+q,()=>routeSemantic(q)===null);
 check("unknown context",()=>semanticAnswer("Semantic sense John 99:99; G3056").semantic.status==="insufficient indexed evidence");
 check("wrong arity",()=>semanticAnswer("Compare senses G3056; John 1:1").semantic.missing[0].includes("format"));
 check("missing edition",()=>semanticAnswer(examples[0]).semantic.status==="context unavailable");
 check("no guessed citations",()=>semanticAnswer(examples[0]).citations.length===0);
 check("no unsupported annotation display",()=>semanticAnswer(examples[0]).semantic.records.length===0);
 check("length limit",()=>routeSemantic("Semantic sense "+"X".repeat(501))===null);
 return {total:cases.length,passed:cases.filter(c=>c.pass).length,cases};}
export function runPhase12IAudit(){const reports=[["12I.1 contextual senses",runSenseAudit()],["12I.2 semantic relationships",runRelationshipAudit()],["12I.3 biblical idioms",runIdiomAudit()],["Initial routing and evidence guards",runSemanticRoutingAudit()]].map(([stage,r])=>({stage,...r}));return {total:reports.reduce((n,r)=>n+r.total,0),passed:reports.reduce((n,r)=>n+r.passed,0),reports,kind:"Structural checks, not independent scholarly review or general semantic comprehension."};}
