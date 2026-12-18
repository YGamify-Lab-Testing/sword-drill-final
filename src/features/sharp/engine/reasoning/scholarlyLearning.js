import {normalizeCrossref,reviewTheologicalSource,REVIEW_FIXTURE,SOURCE_FIXTURE} from "./theologicalSourceReview.js";
import {retrieveCatalogRange} from "./catalogStudy.js";
import {extractResearchRefs} from "./dynamicResearch.js";
import {epistemicFixture} from "./epistemicEvaluation.js";
const clean=(x,n)=>typeof x==="string"?x.trim().slice(0,n):"";
const date=x=>typeof x==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&!Number.isNaN(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x;
const norm=s=>String(s??"").trim().toLowerCase();
const validDOI=s=>typeof s==="string"&&/^10\.\d{4,9}\/[^\s<>"?#]+$/i.test(s)&&s.length<=250;
const day=(s,n)=>new Date(Date.parse(s)+n*86400000).toISOString().slice(0,10);
export const SCHOLARLY_REGISTRY=[
 {id:"jbl",title:"Journal of Biblical Literature",issn:"0021-9231",group:"Broad biblical studies",url:"https://www.sbl-site.org/sbl-press/browse-journals/journal-of-biblical-literature/"},
 {id:"nts",title:"New Testament Studies",issn:"0028-6885",group:"New Testament",url:"https://www.cambridge.org/core/journals/new-testament-studies/information/about-this-journal"},
 {id:"vt",title:"Vetus Testamentum",issn:"0042-4935",group:"Hebrew Bible",url:"https://www.jstor.org/journal/vetustestamentum"},
 {id:"tc",title:"TC: A Journal of Biblical Textual Criticism",issn:"1089-7747",group:"Textual criticism",url:"https://www.sbl-site.org/sbl-press/browse-journals/textual-criticism/"},
 {id:"ajs",title:"AJS Review",issn:"0364-0094",group:"Jewish studies",url:"https://journals.pennpress.org/ajs-review/home/"},
 {id:"jts",title:"The Journal of Theological Studies",issn:"0022-5185",group:"Theological research",url:"https://academic.oup.com/jts/pages/About"},
 {id:"church",title:"Church History",issn:"0009-6407",group:"Reception and history",url:"https://www.cambridge.org/core/journals/church-history/information/about-this-journal"}
];
export const EVIDENCE_KINDS=["textual-criticism","original-language","historical-context","literary-context","theological-interpretation","reception-history"];
export const RIGHTS_KINDS=["original-paraphrase","licensed-annotation"];
export const SCHOLARLY_SCOPE="Curator-approved notes are a separate, local scholarly interpretation layer, not Scripture or independently verified truth. A journal, method, declared perspective, recency or number of citations does not determine correctness. The same requirements apply to every perspective. Approval is a local review decision, not authentication of a scholar or institutional endorsement.";
const sourceFields="DOI,title,author,container-title,publisher,published,issued,type,license,update-to,updated-by,ISSN";
const titleKey=s=>norm(s).replace(/[^a-z0-9]+/g,"");
export function normalizeScholarlyRecord(raw,today){
 const r=normalizeCrossref({message:{items:[raw]}},today)[0];if(!r)return null;
 return {...r,updateNotice:r.updateNotice||(Array.isArray(raw["updated-by"])&&raw["updated-by"].length>0),issns:(Array.isArray(raw.ISSN)?raw.ISSN:[]).filter(x=>/^\d{4}-\d{3}[\dX]$/i.test(x)).slice(0,8)};
}
async function requestMetadata(u,fetcher){
 const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),15000);
 try{const res=await fetcher(u.toString(),{redirect:"error",credentials:"omit",signal:ctl.signal,headers:{Accept:"application/json"}});if(!res.ok)throw Error("Crossref metadata HTTP "+res.status);const raw=await res.text();if(raw.length>3000000)throw Error("Metadata response exceeds size limit.");return JSON.parse(raw);}
 finally{clearTimeout(timer);}
}
export async function discoverRegistrySource(id,{today=new Date().toISOString().slice(0,10),since=day(today,-90),fetcher=fetch}={}){
 const source=SCHOLARLY_REGISTRY.find(s=>s.id===id);if(!source||!date(today)||!date(since)||since>today)throw Error("Invalid registry selection or date range.");
 const u=new URL("https://api.crossref.org/works");u.searchParams.set("filter","issn:"+source.issn+",from-index-date:"+since+",until-index-date:"+today);u.searchParams.set("select",sourceFields);u.searchParams.set("rows","20");u.searchParams.set("sort","indexed");u.searchParams.set("order","desc");
 const payload=await requestMetadata(u,fetcher);if(!Array.isArray(payload?.message?.items))throw Error("Invalid registry response.");
 const map=new Map();for(const raw of payload.message.items.slice(0,20)){const r=normalizeScholarlyRecord(raw,today);if(r&&(r.issns.includes(source.issn)||titleKey(r.venue)===titleKey(source.title)))map.set(r.doi,r);}
 const total=payload.message["total-results"];
 return {registryId:id,since,retrieved:today,candidates:[...map.values()],totalReported:Number.isInteger(total)&&total>=0?total:null,limited:!Number.isInteger(total)||total>20||payload.message.items.length>20,qualification:"A bounded metadata sample, not a complete journal scan or guarantee of current scholarship."};
}
export async function refreshScholarlyDOI(doi,{today=new Date().toISOString().slice(0,10),fetcher=fetch}={}){
 if(!validDOI(doi)||!date(today))throw Error("Invalid DOI or retrieval date.");
 const u=new URL("https://api.crossref.org/works/"+encodeURIComponent(doi.toLowerCase()));
 const p=await requestMetadata(u,fetcher),r=normalizeScholarlyRecord(p.message,today);
 if(!r||r.doi!==doi.toLowerCase())throw Error("DOI identity mismatch.");return r;
}
export function dueRegistrySources(schedule,today){
 if(!date(today)||![7,30,90].includes(schedule?.interval)||schedule.enabled!==true)return [];
 return SCHOLARLY_REGISTRY.filter(s=>!date(schedule.lastScan?.[s.id])||schedule.lastScan[s.id]>today||day(schedule.lastScan[s.id],schedule.interval)<=today).map(s=>s.id);
}
const stableMeta=s=>JSON.stringify([s.doi,s.title,s.venue||"",s.year||null,s.kind||"",s.authors||[],!!s.updateNotice,(s.licenseURLs||[]).slice().sort()]);
export function metadataChange(old,fresh){
 return !old||!fresh||old.doi!==fresh.doi||stableMeta(old)!==stableMeta(fresh);
}
export function emptyScholarlyPack(){return {schema:1,events:[]};}
function assertPack(pack){
 if(!pack||pack.schema!==1||!Array.isArray(pack.events)||pack.events.length>60||JSON.stringify(pack).length>700000)throw Error("Invalid or oversized scholarly ledger.");
 const states=[new Map()],held=new Set();
 for(let i=0;i<pack.events.length;i++){
  const e=pack.events[i],prior=new Map(states[i]);if(e.version!==i+1||!date(e.date)||(i>0&&pack.events[i-1].date>e.date))throw Error("Invalid ledger version/date.");
  if(e.action==="approve"){
   const a=e.annotation;
   if(!a||!validDOI(a.source?.doi)||a.key!==a.source.doi+"|"+a.review?.edition+"|"+a.review?.references?.join(";")||!date(a.source.retrieved)||!EVIDENCE_KINDS.includes(a.evidenceKind)||!RIGHTS_KINDS.includes(a.rights)||!clean(a.rightsNote,500)||!clean(a.evidenceNote,1000)||!clean(a.review?.locator,240)||!clean(a.review?.statement,1200)||!Array.isArray(a.review?.references)||!a.review.references.length||!a.review.sourceIds?.length||!Array.isArray(a.flags)||a.source.doi!==a.review?.source?.doi||a.attested!==true)throw Error("Invalid approved annotation.");
   if(held.has(a.source.doi))throw Error("Held publication cannot be reactivated by approval.");
   if(a.source.provider!=="Crossref"||a.source.url!=="https://doi.org/"+a.source.doi||a.source.updateNotice||!clean(a.source.title,500)||a.source.retrieved>e.date||day(a.source.retrieved,90)<e.date||!clean(a.review.context,800)||!clean(a.review.assumptions,800)||!clean(a.review.alternative,800)||!clean(a.review.counterevidence,800)||(!clean(a.review.language,800)&&a.review.languageNotRelevant!==true)||a.review.method==="not-disclosed"||a.review.certainty==="not-assessed")throw Error("Approval requirements not met.");
   if(["textual-criticism","original-language"].includes(a.evidenceKind)&&(!clean(a.review.language,800)||a.review.languageNotRelevant))throw Error("Original-language review is required for this evidence category.");
   prior.set(a.key,a);
  }else if(e.action==="hold"){
   if(!validDOI(e.doi)||!clean(e.reason,500))throw Error("Invalid hold.");held.add(e.doi);for(const [k,a] of prior)if(a.source.doi===e.doi)prior.delete(k);
  }else if(e.action==="refresh"){
   if(!validDOI(e.doi)||!date(e.retrieved)||e.retrieved!==e.date||held.has(e.doi)||![...prior.values()].some(a=>a.source.doi===e.doi))throw Error("Invalid metadata refresh.");
   for(const [k,a] of prior)if(a.source.doi===e.doi){if(a.source.retrieved>e.retrieved)throw Error("Refresh cannot move backwards.");prior.set(k,{...a,source:{...a.source,retrieved:e.retrieved},review:{...a.review,source:{...a.review.source,retrieved:e.retrieved}}});}
  }else if(e.action==="rollback"){
   if(!Number.isInteger(e.target)||e.target<0||e.target>i)throw Error("Invalid rollback target.");
   prior.clear();for(const [k,a] of states[e.target])if(!held.has(a.source.doi))prior.set(k,a);
  }else if(e.action==="withdraw"){
   if(!prior.has(e.key))throw Error("Unknown annotation.");prior.delete(e.key);
  }else throw Error("Unknown ledger action.");
  states.push(prior);
 }
 return {active:[...states.at(-1).values()],held:[...held],version:pack.events.length};
}
export function scholarlyPackView(pack){return assertPack(pack);}
const append=(pack,event)=>{assertPack(pack);if(pack.events.length>=60)throw Error("Ledger is full; export and archive before starting a new ledger.");const next={schema:1,events:[...pack.events,{...event,version:pack.events.length+1}]};assertPack(next);return next;};
export function approveScholarlyAnnotation(pack,candidate,input,details,bible,parse,today){
 const view=assertPack(pack);
 if(!date(today)||!date(candidate?.retrieved)||candidate.retrieved>today||day(candidate.retrieved,90)<today)throw Error("Refresh publication metadata before approval.");
 if(view.held.includes(candidate.doi)||candidate.updateNotice)throw Error("Publication update or hold needs independent correction review; approval withheld.");
 if(details?.attested!==true||!RIGHTS_KINDS.includes(details.rights)||!EVIDENCE_KINDS.includes(details.evidenceKind)||!clean(details.rightsNote,500)||!clean(details.evidenceNote,1000))throw Error("Record rights, evidence category, rationale and explicit curator attestation.");
 const checked=reviewTheologicalSource(candidate,input,bible,parse);
 const r=checked.review;if(!r||!r.locator||r.method==="not-disclosed"||!r.context||!r.assumptions||!r.alternative||!r.counterevidence||(!r.language&&!r.languageNotRelevant)||r.certainty==="not-assessed")throw Error("Complete the precise locator, context, assumptions, alternatives, counterevidence, language and certainty review first.");
 if(details.evidenceKind==="textual-criticism"||details.evidenceKind==="original-language"){if(!r.language||r.languageNotRelevant)throw Error("Record the original-language or textual evidence for this category.");}
 const a={key:candidate.doi+"|"+r.edition+"|"+r.references.join(";"),source:{doi:candidate.doi,title:candidate.title,venue:candidate.venue||"",year:candidate.year||null,kind:candidate.kind||"",authors:candidate.authors||[],licenseURLs:candidate.licenseURLs||[],retrieved:candidate.retrieved,updateNotice:!!candidate.updateNotice,url:"https://doi.org/"+candidate.doi,provider:"Crossref"},review:r,flags:checked.flags,evidenceKind:details.evidenceKind,evidenceNote:clean(details.evidenceNote,1000),rights:details.rights,rightsNote:clean(details.rightsNote,500),attested:true};
 return append(pack,{action:"approve",date:today,annotation:a});
}
export function reconcileScholarlyMetadata(pack,fresh,today){
 const active=assertPack(pack).active.filter(a=>a.source.doi===fresh?.doi);
 if(!active.length)return pack;
 if(fresh.retrieved!==today||!date(today))throw Error("Fresh metadata date mismatch.");
 if(fresh.updateNotice||active.some(a=>metadataChange(a.source,fresh)))return holdScholarlyDOI(pack,fresh.doi,"Publication metadata changed or an update relation appeared; re-review required.",today);
 if(active.every(a=>a.source.retrieved===today))return pack;
 return append(pack,{action:"refresh",doi:fresh.doi,retrieved:today,date:today});
}
export function holdScholarlyDOI(pack,doi,reason,today){return append(pack,{action:"hold",doi,reason:clean(reason,500),date:today});}
export function rollbackScholarlyPack(pack,target,today){return append(pack,{action:"rollback",target,date:today});}
export function withdrawScholarlyAnnotation(pack,key,today){return append(pack,{action:"withdraw",key,date:today});}
export function scholarlyComparison(a,b){
 if(!a||!b||a.key===b.key||a.review.edition!==b.review.edition)return {status:"comparison withheld",qualification:SCHOLARLY_SCOPE};
 return {status:"competing or complementary notes; unresolved",left:a.review.statement,right:b.review.statement,shared:a.review.sourceIds.filter(x=>b.review.sourceIds.includes(x)),samePublication:a.source.doi===b.source.doi,methods:[a.review.method,b.review.method],evidenceKinds:[a.evidenceKind,b.evidenceKind],flags:[a.flags,b.flags],qualification:SCHOLARLY_SCOPE+" Shared sources and overlap do not prove independent corroboration. No rankings or doctrinal verdict."};
}
// Imported notes never import approvals. Re-discovery and attestation are required.
export function importScholarlyDrafts(raw){
 if(typeof raw!=="string"||raw.length>700000)throw Error("Import exceeds budget.");
 const p=JSON.parse(raw),arr=Array.isArray(p.reviews)?p.reviews:Array.isArray(p.events)?p.events.filter(e=>e.action==="approve").map(e=>({review:e.annotation?.review})):null;
 if(!arr||arr.length>60)throw Error("Expected review-note export or ledger export.");
 const map=new Map();
 for(const x of arr){const r=x?.review;if(!validDOI(r?.source?.doi)||!Array.isArray(r.references)||!clean(r.statement,1200))continue;const input={statement:clean(r.statement,1200),references:r.references.map(x=>clean(x,100)).join("; "),method:r.method,certainty:r.certainty,locator:clean(r.locator,240),assumptions:clean(r.assumptions,800),context:clean(r.context,800),alternative:clean(r.alternative,800),counterevidence:clean(r.counterevidence,800),language:clean(r.language,800),languageNotRelevant:r.languageNotRelevant===true,declaredPerspective:clean(r.declaredPerspective,180),reportedSignals:r.reportedSignals||{}};map.set(r.source.doi,{doi:r.source.doi,input,status:"unapproved imported draft"});}
 return [...map.values()].slice(0,20);
}
export function lookupScholarlyEvidence(pack,reference,bible,parse,today){
 const view=assertPack(pack),p=extractResearchRefs(reference,parse),out={status:"no reviewed scholarly notes",notes:[],withheld:[],citations:[],qualification:SCHOLARLY_SCOPE};
 if(!date(today)||p.error||p.refs?.length!==1||p.remainder.trim())return {...out,status:"exact Bible reference required"};
 const target=retrieveCatalogRange(bible,p.refs[0].reference,parse);if(!target?.length)return {...out,status:"reference unavailable"};
 const ids=new Set(target.map(v=>v.id)),map=new Map();
 for(const a of view.active){
  if(a.review.edition!==bible.translation||!a.review.sourceIds.some(id=>ids.has(id)))continue;
  if(a.source.updateNotice||a.source.retrieved>today||day(a.source.retrieved,90)<today){out.withheld.push({doi:a.source.doi,reason:"Publication update or stale metadata."});continue;}
  const input={...a.review,references:a.review.references.join("; ")};
  const fresh=reviewTheologicalSource(a.source,input,bible,parse);
  if(!fresh.review||fresh.review.sourceIds.length!==a.review.sourceIds.length||!fresh.review.sourceIds.every(id=>a.review.sourceIds.includes(id))){out.withheld.push({doi:a.source.doi,reason:"Bible evidence no longer verifies."});continue;}
  out.notes.push({key:a.key,source:a.source,statement:a.review.statement,locator:a.review.locator,method:a.review.method,evidenceKind:a.evidenceKind,evidenceNote:a.evidenceNote,alternative:a.review.alternative,counterevidence:a.review.counterevidence,flags:fresh.flags,sourceIds:fresh.review.sourceIds,qualification:"Locally approved paraphrase; not a Scripture quotation."});
  for(const v of fresh.citations)map.set(v.id,v);
  if(out.notes.length===10)break;
 }
 out.citations=[...map.values()];if(out.notes.length)out.status="local scholarly annotations retrieved";return out;
}
export function auditScholarlyPack(pack,bible,parse,today){
 const view=assertPack(pack);
 const checks=view.active.map(a=>{
  if(a.review.edition!==bible.translation)return {key:a.key,status:"other edition; not validated here"};
  const fresh=reviewTheologicalSource(a.source,{...a.review,references:a.review.references.join("; ")},bible,parse);
  const eligible=date(today)&&!a.source.updateNotice&&a.source.retrieved<=today&&day(a.source.retrieved,90)>=today&&fresh.review&&fresh.review.sourceIds.length===a.review.sourceIds.length&&fresh.review.sourceIds.every(id=>a.review.sourceIds.includes(id));
  return {key:a.key,status:eligible?"eligible; evidence rechecked":"withheld; re-review required"};
 });
 return {version:view.version,edition:bible.translation,checks,eligible:checks.filter(c=>c.status==="eligible; evidence rechecked").length,withheld:checks.filter(c=>c.status==="withheld; re-review required").length,qualification:SCHOLARLY_SCOPE};
}
export function runScholarlyAudit(){
 const reports=[],run=(stage,fn)=>{const cases=[];fn((name,f)=>{try{cases.push({name,pass:!!f()});}catch(e){cases.push({name,pass:false,error:String(e.message||e)});}});reports.push({stage,cases,total:cases.length,passed:cases.filter(c=>c.pass).length});};
 const today="2026-12-18",f=epistemicFixture(),candidate=normalizeScholarlyRecord(SOURCE_FIXTURE.message.items[0],today),other=normalizeScholarlyRecord(SOURCE_FIXTURE.message.items[1],today),details={rights:"original-paraphrase",rightsNote:"Synthetic personal paraphrase.",evidenceKind:"literary-context",evidenceNote:"Synthetic review rationale.",attested:true};
 const approve=(p=emptyScholarlyPack(),c=candidate,i=REVIEW_FIXTURE,d=details)=>approveScholarlyAnnotation(p,c,i,d,f.bible,f.parse,today);
 const fails=fn=>{try{fn();return false;}catch{return true;}};
 const p=approve(),v=scholarlyPackView(p),a=v.active[0];
 run("12V.1 registry and diversity",check=>{
  for(const s of SCHOLARLY_REGISTRY){check(s.id+" valid ISSN",()=>/^\d{4}-\d{3}[\dX]$/.test(s.issn));check(s.id+" HTTPS scope",()=>s.url.startsWith("https://")&&!!s.group);}
  check("distinct journals",()=>new Set(SCHOLARLY_REGISTRY.map(s=>s.issn)).size===SCHOLARLY_REGISTRY.length);
  check("distinct disciplines",()=>new Set(SCHOLARLY_REGISTRY.map(s=>s.group)).size===SCHOLARLY_REGISTRY.length);
 });
 run("12V.2 update discovery and scheduling",check=>{
  for(const interval of [7,30,90]){check("first due "+interval,()=>dueRegistrySources({enabled:true,interval},today).length===SCHOLARLY_REGISTRY.length);check("not due "+interval,()=>!dueRegistrySources({enabled:true,interval,lastScan:Object.fromEntries(SCHOLARLY_REGISTRY.map(s=>[s.id,today]))},today).length);}
  check("disabled",()=>!dueRegistrySources({enabled:false,interval:7},today).length);
  check("invalid interval",()=>!dueRegistrySources({enabled:true,interval:1},today).length);
  check("update-to and updated-by",()=>["update-to","updated-by"].every(k=>normalizeScholarlyRecord({...SOURCE_FIXTURE.message.items[0],[k]:[{}]},today).updateNotice));
  for(const k of ["title","year","venue","kind","authors","licenseURLs","updateNotice"])check("metadata change "+k,()=>metadataChange(candidate,{...candidate,[k]:k==="updateNotice"?true:k==="licenseURLs"?["https://example.invalid/license"]:"changed"}));
  check("retrieval date alone not change",()=>!metadataChange(candidate,{...candidate,retrieved:"2026-12-19"}));
 });
 run("12V.3 rights and annotation intake",check=>{
  for(const k of ["rights","rightsNote","evidenceNote","evidenceKind","attested"])check("missing "+k,()=>fails(()=>approve(undefined,undefined,undefined,{...details,[k]:null})));
  check("approved paraphrase",()=>a.rights==="original-paraphrase");
  check("licensed annotation",()=>scholarlyPackView(approve(undefined,undefined,undefined,{...details,rights:"licensed-annotation"})).active[0].rights==="licensed-annotation");
  check("import removes approval",()=>importScholarlyDrafts(JSON.stringify(p))[0].status==="unapproved imported draft");
  check("legacy import",()=>importScholarlyDrafts(JSON.stringify({reviews:[{review:a.review}]}))[0].doi===candidate.doi);
  check("malformed import",()=>fails(()=>importScholarlyDrafts("{}")));
 });
 run("12V.4 evidence categories and exact Scripture",check=>{
  for(const kind of EVIDENCE_KINDS)check(kind,()=>scholarlyPackView(approve(undefined,undefined,undefined,{...details,evidenceKind:kind})).active[0].evidenceKind===kind);
  for(const k of ["locator","context","assumptions","alternative","counterevidence","language"])check("missing "+k,()=>fails(()=>approve(undefined,undefined,{...REVIEW_FIXTURE,[k]:""})));
  check("language relevant to textual claims",()=>fails(()=>approve(undefined,undefined,{...REVIEW_FIXTURE,language:"",languageNotRelevant:true},{...details,evidenceKind:"textual-criticism"})));
  check("invalid references",()=>fails(()=>approve(undefined,undefined,{...REVIEW_FIXTURE,references:"Hezekiah 1:1"})));
 });
 run("12V.5 bias and correction safeguards",check=>{
  check("metadata update holds approval",()=>fails(()=>approve(undefined,{...candidate,updateNotice:true})));
  check("stale metadata",()=>fails(()=>approve(undefined,{...candidate,retrieved:"2025-12-18"})));
  check("future metadata",()=>fails(()=>approve(undefined,{...candidate,retrieved:"2027-01-01"})));
  check("same criteria across traditions",()=>JSON.stringify(scholarlyPackView(approve(undefined,undefined,{...REVIEW_FIXTURE,declaredPerspective:"Catholic"})).active[0].flags)===JSON.stringify(scholarlyPackView(approve(undefined,undefined,{...REVIEW_FIXTURE,declaredPerspective:"Protestant"})).active[0].flags));
  check("reported flags remain",()=>scholarlyPackView(approve(undefined,undefined,{...REVIEW_FIXTURE,reportedSignals:{"anachronism":"Specific synthetic concern"}})).active[0].flags.some(x=>x.id==="reported-anachronism"));
 });
 run("12V.6 compare without rankings",check=>{
  const b=scholarlyPackView(approve(p,other)).active[1];
  check("shared text",()=>scholarlyComparison(a,b).shared.length===2);
  check("no verdict",()=>scholarlyComparison(a,b).status.includes("unresolved"));
  check("same record",()=>scholarlyComparison(a,a).status==="comparison withheld");
  check("different edition",()=>scholarlyComparison(a,{...b,review:{...b.review,edition:"other"}}).status==="comparison withheld");
  check("same publication not independent",()=>scholarlyComparison(a,{...b,source:a.source}).samePublication);
 });
 run("12V.7 versioning, approval and immutable rollback",check=>{
  const p2=approve(p,other),w=withdrawScholarlyAnnotation(p2,a.key,today),r=rollbackScholarlyPack(w,1,today),h=holdScholarlyDOI(p2,candidate.doi,"Correction notice",today);
  check("prior immutable",()=>p.events.length===1&&v.active.length===1);
  check("new version",()=>scholarlyPackView(p2).version===2&&scholarlyPackView(p2).active.length===2);
  check("withdrawal",()=>scholarlyPackView(w).active.length===1&&scholarlyPackView(w).active[0].source.doi===other.doi);
  check("rollback append",()=>scholarlyPackView(r).version===4&&scholarlyPackView(r).active[0].key===a.key);
  check("hold blocks rollback",()=>!scholarlyPackView(rollbackScholarlyPack(h,1,today)).active.length);
  check("hold blocks reapproval",()=>fails(()=>approve(h)));
  check("unchanged refresh advances check date",()=>scholarlyPackView(reconcileScholarlyMetadata(p,{...candidate,retrieved:"2026-12-19"},"2026-12-19")).active[0].source.retrieved==="2026-12-19");
  check("changed metadata holds",()=>!scholarlyPackView(reconcileScholarlyMetadata(p,{...candidate,title:"Changed title",retrieved:"2026-12-19"},"2026-12-19")).active.length);
  check("invalid version",()=>fails(()=>scholarlyPackView({schema:1,events:[{...p.events[0],version:2}]})));
  check("unknown action",()=>fails(()=>scholarlyPackView({schema:1,events:[{version:1,date:today,action:"invent"}]})));
  check("invalid rollback",()=>fails(()=>rollbackScholarlyPack(p,30,today)));
 });
 run("12V.8 re-audit and approved retrieval",check=>{
  const ask=(pack=p,ref="John 1:1",d=today)=>lookupScholarlyEvidence(pack,ref,f.bible,f.parse,d);
  check("lookup matching explicit reference",()=>ask().notes.length===1&&ask().citations.length===2);
  check("unrelated not transferred",()=>!ask(p,"Romans 12:2").notes.length);
  check("invalid ref",()=>!ask(p,"John 1:1 proves all").notes.length);
  check("stale retrieval withheld",()=>!ask(p,"John 1:1","2027-12-18").notes.length);
  check("rollback removes answer",()=>!ask(rollbackScholarlyPack(p,0,today)).notes.length);
  check("held source withheld",()=>!ask(holdScholarlyDOI(p,candidate.doi,"correction",today)).notes.length);
  check("source and scripture separated",()=>ask().notes[0].statement!==ask().citations[0].text&&ask().notes[0].qualification.includes("not a Scripture quotation"));
  check("edition isolation",()=>!lookupScholarlyEvidence(p,"John 1:1",{...f.bible,translation:"other"},f.parse,today).notes.length);
  check("version re-audit",()=>auditScholarlyPack(p,f.bible,f.parse,today).eligible===1);
  check("expired version re-audit",()=>auditScholarlyPack(p,f.bible,f.parse,"2027-12-18").withheld===1);
  check("missing verse",()=>{const x=epistemicFixture();x.verses.delete("John 1:14");return !lookupScholarlyEvidence(p,"John 1:1",x.bible,x.parse,today).notes.length;});
 });
 return {reports,passed:reports.reduce((n,r)=>n+r.passed,0),total:reports.reduce((n,r)=>n+r.total,0)};
}
