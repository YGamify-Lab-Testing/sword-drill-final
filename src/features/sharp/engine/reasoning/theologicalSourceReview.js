import {retrieveCatalogRange} from "./catalogStudy.js";
import {epistemicFixture} from "./epistemicEvaluation.js";
import {extractResearchRefs} from "./dynamicResearch.js";
const str=(x,n)=>typeof x==="string"?x.trim().slice(0,n):"";
const doi=x=>/^10\.\d{4,9}\/[^\s<>"?#]+$/i.test(x);
const date=x=>/^\d{4}-\d{2}-\d{2}$/.test(x)&&!Number.isNaN(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x;
const scope="Source metadata and reviewer notes are not Scripture, independent scholarly verification, or proof of bias. Flags describe review gaps or potential interpretive risks, not an author's beliefs or motives. All sources receive the same criteria.";
export const BIAS_SIGNALS=[
 ["selective-evidence","Selective evidence / possible confirmation bias"],
 ["asymmetric-standards","Different evidentiary standards for competing readings"],
 ["translation-dependence","Possible translation-dependent overstatement"],
 ["lexical-overreach","Possible lexical or grammatical overreach"],
 ["anachronism","Possible anachronistic reading"],
 ["tradition-as-proof","Possible circular reliance on a theological tradition"]
];
export const REVIEW_METHODS=["historical-context","literary-context","textual-criticism","original-language","canonical","theological-system","reception-history","other","not-disclosed"];
export function normalizeCrossref(payload,today){
 if(!date(today)||!Array.isArray(payload?.message?.items))throw Error("Invalid Crossref response or retrieval date.");
 const map=new Map();
 for(const x of payload.message.items.slice(0,50)){
  const id=str(x.DOI,250).toLowerCase(),title=str(x.title?.[0],500);if(!doi(id)||!title||map.has(id))continue;
  const year=x.published?.["date-parts"]?.[0]?.[0]??x.issued?.["date-parts"]?.[0]?.[0];
  map.set(id,{doi:id,title,authors:(Array.isArray(x.author)?x.author:[]).slice(0,20).map(a=>str([a.given,a.family].filter(Boolean).join(" "),180)).filter(Boolean),venue:str(x["container-title"]?.[0]||x.publisher,240),year:Number.isInteger(year)&&year>0&&year<=9999?year:null,kind:str(x.type,60),retrieved:today,url:"https://doi.org/"+id,provider:"Crossref",status:"metadata candidate only",licenseURLs:(Array.isArray(x.license)?x.license:[]).slice(0,5).map(l=>str(l.URL,300)).filter(l=>/^https?:\/\//i.test(l)),updateNotice:Array.isArray(x["update-to"])&&x["update-to"].length>0});
 }
 return [...map.values()];
}
// Never fetch arbitrary user-provided URLs or abstracts/full text.
// A query goes to the official bibliographic API only, on explicit request.
export async function discoverTheologicalSources(topic,{fetcher=globalThis.fetch,today=new Date().toISOString().slice(0,10),fromYear=""}={}){
 const q=str(topic,180);if(!q||String(topic).trim().length>180)throw Error("Enter a research topic of 1–180 characters.");
 const u=new URL("https://api.crossref.org/works");u.searchParams.set("query.bibliographic",q);u.searchParams.set("rows","20");
 u.searchParams.set("select","DOI,title,author,container-title,publisher,published,issued,type,license,update-to");
 if(fromYear!==""){if(!/^\d{4}$/.test(String(fromYear))||Number(fromYear)<1500||Number(fromYear)>Number(today.slice(0,4)))throw Error("Invalid starting year.");u.searchParams.set("filter","from-pub-date:"+fromYear+"-01-01");}
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);
 try{const res=await fetcher(u.toString(),{signal:controller.signal,credentials:"omit",redirect:"error",headers:{Accept:"application/json"}});if(!res.ok)throw Error("Metadata service returned "+res.status+".");const raw=await res.text();if(raw.length>3000000)throw Error("Metadata response exceeds budget.");return normalizeCrossref(JSON.parse(raw),today);}finally{clearTimeout(timer);}
}
const flags=(review)=>{
 const out=[],add=(id,message)=>out.push({id,message});
 if(review.method==="not-disclosed")add("method-unspecified","Review does not identify the interpretive method; clarify its assumptions.");
 if(!review.assumptions)add("assumptions-unrecorded","No interpretive assumptions recorded; distinguish an explicit textual claim from a theological premise.");
 if(!review.context)add("context-unrecorded","No literary or historical context assessment recorded; check for selective quotation or proof-texting.");
 if(!review.alternative)add("alternative-unrecorded","No plausible competing interpretation recorded; consider whether alternatives were fairly examined.");
 if(!review.counterevidence)add("counterevidence-unrecorded","No counterevidence assessment recorded; check for confirmation bias or omitted contrary passages.");
 if(!review.language&&!review.languageNotRelevant)add("language-unrecorded","No original-language or textual-variant check recorded, nor a reason it is unnecessary.");
 if(review.certainty==="absolute")add("absolute-claim-review","Reviewer describes an absolute conclusion; inspect whether the evidence warrants that certainty.");
 if(review.source.updateNotice)add("publication-update","Metadata reports a post-publication update relation; inspect the notice, which does not necessarily mean retraction.");
 for(const [id,label] of BIAS_SIGNALS)if(review.reportedSignals[id])out.push({id:"reported-"+id,message:"Reviewer-reported concern: "+label+".",observation:review.reportedSignals[id]});
 if(!review.locator)add("locator-missing","No page, section or precise locator recorded; interpretation cannot be independently checked from these notes.");
 return out;
};
export function reviewTheologicalSource(candidate,input,bible,parse){
 const fail=error=>({status:"review withheld",error,flags:[],citations:[],qualification:scope});
 if(!candidate||candidate.provider!=="Crossref"||!doi(candidate.doi)||!str(candidate.title,500)||!date(candidate.retrieved))return fail("A valid discovery record is required.");
 if(!input||!REVIEW_METHODS.includes(input.method)||!["tentative","bounded","absolute","not-assessed"].includes(input.certainty))return fail("Choose a method and certainty assessment.");
 const statement=str(input.statement,1200),locator=str(input.locator,240),refs=str(input.references,350);
 if(!statement||!refs)return fail("Enter your own paraphrase of the interpretation and at least one exact Bible reference.");
 const parsed=extractResearchRefs(refs,parse);
 if(parsed.error||!parsed.refs?.length||parsed.remainder.replace(/[;,\s]+/g,""))return fail("Use up to three exact same-chapter references separated by semicolons.");
 const map=new Map();
 for(const ref of parsed.refs){const vs=retrieveCatalogRange(bible,ref.reference,parse);if(!vs?.length||vs.some(v=>!v.id||v.translation!==bible.translation||!v.text?.trim()||!bible.validate(v)))return fail("Required Bible passage unavailable.");for(const v of vs){const old=map.get(v.id);if(old&&["text","reference","translation"].some(k=>old[k]!==v[k]))return fail("Conflicting verse identity.");map.set(v.id,v);}}
 const reportedSignals=Object.fromEntries(BIAS_SIGNALS.map(([id])=>[id,str(input.reportedSignals?.[id],600)]));
 const review={reportedSignals,source:{doi:candidate.doi.toLowerCase(),title:str(candidate.title,500),url:"https://doi.org/"+candidate.doi.toLowerCase(),provider:"Crossref",retrieved:candidate.retrieved,year:candidate.year||null,updateNotice:candidate.updateNotice===true},statement,locator,method:input.method,certainty:input.certainty,assumptions:str(input.assumptions,800),context:str(input.context,800),alternative:str(input.alternative,800),counterevidence:str(input.counterevidence,800),language:str(input.language,800),languageNotRelevant:input.languageNotRelevant===true,declaredPerspective:str(input.declaredPerspective,180)||null,references:parsed.refs.map(p=>p.reference),edition:bible.translation,sourceIds:[...map.keys()]};
 return {status:"review notes recorded; not verified interpretation",review,flags:flags(review),citations:[...map.values()],qualification:scope};
}
export function compareTheologicalReviews(a,b){
 if(!a?.review||!b?.review||a.review.edition!==b.review.edition||a.review.source.doi===b.review.source.doi)return {status:"comparison withheld",qualification:scope};
 const l=a.review,r=b.review,shared=l.sourceIds.filter(id=>r.sourceIds.includes(id));
 return {status:"side-by-side review; no ranked verdict",left:l.source.doi,right:r.source.doi,sharedVerseIds:shared,methods:[l.method,r.method],flags:[a.flags.map(f=>f.id),b.flags.map(f=>f.id)],qualification:scope+" Gap counts are not truth scores; different traditions and methods do not imply bias. Shared citations do not constitute independent evidence."};
}
export const SOURCE_FIXTURE={message:{items:[{DOI:"10.99999/example-a",title:["Synthetic fixture A"],author:[{given:"Test",family:"Author"}],published:{"date-parts":[[2025]]},type:"journal-article",abstract:"not copied"},{DOI:"10.99999/example-b",title:["Synthetic fixture B"],type:"journal-article"},{DOI:"10.99999/EXAMPLE-A",title:["Duplicate"]},{DOI:"bad",title:["Invalid"]}]}};
export const REVIEW_FIXTURE={statement:"Synthetic reviewer paraphrase; not a scholarly assertion.",references:"John 1:1; John 1:14",method:"literary-context",certainty:"bounded",locator:"p. 3",assumptions:"Fixture assumption",context:"Fixture context",alternative:"Fixture alternative",counterevidence:"Fixture counterevidence",language:"Fixture language note"};
export function runSourceAudit(run){
 const {bible,parse}=epistemicFixture(),rows=normalizeCrossref(SOURCE_FIXTURE,"2026-12-18"),ask=(input=REVIEW_FIXTURE,i=0)=>reviewTheologicalSource(rows[i],input,bible,parse);
 run("12U.5 source discovery and provenance",check=>{
  check("deduplicated DOI",()=>rows.length===2);
  check("metadata only",()=>!JSON.stringify(rows).includes("not copied"));
  check("canonical DOI destination",()=>rows[0].url==="https://doi.org/10.99999/example-a");
  check("retrieval date",()=>rows.every(r=>r.retrieved==="2026-12-18"&&r.status==="metadata candidate only"));
  check("no forged publication year",()=>rows[1].year===null);
  check("no peer-review claim",()=>!JSON.stringify(rows).includes("peer-reviewed"));
  check("invalid metadata date",()=>{try{normalizeCrossref(SOURCE_FIXTURE,"2026-02-30");return false;}catch{return true;}});
  check("reject invalid DOI",()=>!reviewTheologicalSource({...rows[0],doi:"https://example.com"},REVIEW_FIXTURE,bible,parse).review);
 });
 run("12U.6 interpretation review and exact Scripture",check=>{
  check("separate notes and verses",()=>{const a=ask();return a.review.statement===REVIEW_FIXTURE.statement&&a.citations.every(v=>bible.validate(v)&&v.text!==a.review.statement);});
  check("missing statement",()=>!ask({...REVIEW_FIXTURE,statement:""}).review);
  check("bad method",()=>!ask({...REVIEW_FIXTURE,method:"author is biased"}).review);
  check("bad reference",()=>!ask({...REVIEW_FIXTURE,references:"Hezekiah 1:1"}).review);
  check("no trailing claims",()=>!ask({...REVIEW_FIXTURE,references:"John 1:1 proves everything"}).review);
  check("exact edition",()=>ask().citations.every(v=>v.translation===bible.translation));
  check("missing passage",()=>{const f=epistemicFixture();f.verses.delete("John 1:1");return !reviewTheologicalSource(rows[0],REVIEW_FIXTURE,f.bible,f.parse).review;});
 });
 run("12U.7 bias indicators without doctrinal weighting",check=>{
  for(const [field,id,value] of [["method","method-unspecified","not-disclosed"],["assumptions","assumptions-unrecorded",""],["context","context-unrecorded",""],["alternative","alternative-unrecorded",""],["counterevidence","counterevidence-unrecorded",""],["language","language-unrecorded",""],["certainty","absolute-claim-review","absolute"],["locator","locator-missing",""]])check(id,()=>ask({...REVIEW_FIXTURE,[field]:value}).flags.some(f=>f.id===id));
  check("same criteria across disclosed perspectives",()=>JSON.stringify(ask({...REVIEW_FIXTURE,declaredPerspective:"Catholic"}).flags)===JSON.stringify(ask({...REVIEW_FIXTURE,declaredPerspective:"Protestant"}).flags));
  check("unknown perspective not classified",()=>ask().review.declaredPerspective===null);
  check("no false bias-free declaration",()=>ask().qualification.includes("not an author's beliefs or motives")&&ask().flags.length===0);
  check("language exception",()=>!ask({...REVIEW_FIXTURE,language:"",languageNotRelevant:true}).flags.some(f=>f.id==="language-unrecorded"));
  for(const [id] of BIAS_SIGNALS)check("reported "+id,()=>{const a=ask({...REVIEW_FIXTURE,reportedSignals:{[id]:"A specific reviewer observation."}});return a.flags.some(f=>f.id==="reported-"+id&&f.observation==="A specific reviewer observation."&&f.message.includes("Reviewer-reported"));});
  check("unknown signal ignored",()=>!ask({...REVIEW_FIXTURE,reportedSignals:{denomination:"disliked"}}).flags.length);
  check("update notice neutral",()=>reviewTheologicalSource({...rows[0],updateNotice:true},REVIEW_FIXTURE,bible,parse).flags.some(f=>f.id==="publication-update"));
 });
 run("12U.8 comparison and non-promotion",check=>{
  check("same evidence, no truth score",()=>{const c=compareTheologicalReviews(ask(),ask({...REVIEW_FIXTURE,method:"canonical"},1));return c.status.includes("no ranked verdict")&&c.sharedVerseIds.length===2;});
  check("duplicate source excluded",()=>compareTheologicalReviews(ask(),ask()).status==="comparison withheld");
  check("mixed editions excluded",()=>{const f=epistemicFixture("other");return compareTheologicalReviews(ask(),reviewTheologicalSource(rows[1],REVIEW_FIXTURE,f.bible,f.parse)).status==="comparison withheld";});
  check("review does not promote",()=>ask().status==="review notes recorded; not verified interpretation");
 });
}
