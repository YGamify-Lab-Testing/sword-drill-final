import {DYNAMIC_BENCHMARK,DYNAMIC_COMPARISONS} from "../../data/dynamicResearchBenchmark.js";
import {DYNAMIC_RESEARCH_INDEX} from "../../data/dynamicResearchIndex.js";
import {sectionAnswer,ledgerFor} from "./researchDossier.js";
import {retrieveCatalogRange} from "./catalogStudy.js";
const books="Genesis|Exodus|Leviticus|Numbers|Deuteronomy|Joshua|Judges|Ruth|1 Samuel|2 Samuel|1 Kings|2 Kings|1 Chronicles|2 Chronicles|Ezra|Nehemiah|Esther|Job|Psalms|Psalm|Proverbs|Ecclesiastes|Song of Solomon|Isaiah|Jeremiah|Lamentations|Ezekiel|Daniel|Hosea|Joel|Amos|Obadiah|Jonah|Micah|Nahum|Habakkuk|Zephaniah|Haggai|Zechariah|Malachi|Matthew|Mark|Luke|John|Acts|Romans|1 Corinthians|2 Corinthians|Galatians|Ephesians|Philippians|Colossians|1 Thessalonians|2 Thessalonians|1 Timothy|2 Timothy|Titus|Philemon|Hebrews|James|1 Peter|2 Peter|1 John|2 John|3 John|Jude|Revelation|Gen|Exod|Lev|Num|Deut|Josh|Judg|Ps|Prov|Isa|Jer|Ezek|Dan|Matt|Mk|Lk|Jn|Rom|1 Cor|2 Cor|Gal|Eph|Phil|Col|Heb|Rev".split("|").sort((a,b)=>b.length-a.length);
const refPattern=()=>new RegExp("\\b("+books.join("|")+")\\s+(\\d+):(\\d+)(?:\\s*[-–—]\\s*(?:(\\d+):)?(\\d+))?\\b","gi");
const norm=s=>String(s??"").normalize("NFKC").toLowerCase().replace(/['’]/g,"").replace(/[^\p{L}\p{N}]+/gu," ").trim().replace(/\s+/g," ");
const stop=new Set("a an the is are was were be been being of to and or in on at for from with about by it this that what which who when where how why does do did can could would should will has have had may might me you your say says said bible scripture scriptures biblical verse verses passage passages show tell explain compare study research question meaning mean context contextual greek hebrew word words interpretation evidence please god jesus christ spirit".split(" "));
const tokens=s=>new Set(norm(s).split(" ").filter(t=>t.length>1&&!stop.has(t)&&!/^\d+$/.test(t)));
const phrase=(q,p)=>p&&(" "+q+" ").includes(" "+p+" ");
const MAX_ROWS=4,MAX_REFERENCES=3,MAX_VERSES=120;
const indexed=DYNAMIC_RESEARCH_INDEX.map(r=>({...r,search:[r.title,...r.aliases].map(norm).filter(Boolean),terms:tokens([r.title,...r.aliases].join(" "))}));
const termFrequency=new Map();for(const r of indexed)for(const t of r.terms)termFrequency.set(t,(termFrequency.get(t)||0)+1);
const weight=t=>1+Math.log((indexed.length+1)/((termFrequency.get(t)||0)+1));
const scope="Ranked research leads, not an automated theological verdict. Relevant passages and curated observations are not necessarily evidence that a proposed claim is true. Shared verses are not independent corroboration. No interpretation is invented for unindexed passages.";
export const DYNAMIC_EXAMPLES=["Research question Did Jesus exist before the incarnation?","Research question What does the Bible say about the Holy Spirit being God?","Research question What does G3056 mean in John 1:1?","Research question Compare new covenant versus Sabbath observance","Research question What is the context of Romans 12:2?"];
export function routeDynamicResearch(input){
 const raw=String(input??"").trim();const m=raw.match(/^research\s+(question|study)\b\s*(.*)$/is);if(!m)return null;
 const text=m[2].trim();if(!text||text.length>500)return {mode:m[1].toLowerCase(),error:"Enter a research question of 1–500 characters."};
 if(m[1].toLowerCase()==="study")return {mode:"study",selector:text.toLowerCase()};
 if(/(?:^|\s)(?:versus|vs\.?)(?:$)|^compare\s+.*\s+with$/i.test(text))return {mode:"question",error:"Both comparison topics are required."};
 const compare=text.replace(/^compare\s+/i,"").split(/\s+(?:versus|vs\.?|\bversus\b)\s+/i);
 if(compare.length===1&&/^compare\s+/i.test(text)&&/\s+with\s+/i.test(text))return {mode:"question",parts:text.replace(/^compare\s+/i,"").split(/\s+with\s+/i),compare:true};
 return {mode:"question",parts:compare,compare:compare.length>1};
}
export function extractResearchRefs(text,parse){
 const refs=[],hits=[...text.matchAll(refPattern())];
 const left=text.replace(refPattern()," ");
 if(hits.length>MAX_REFERENCES||/\b\d+\s*:\s*\d+/.test(left))return {error:"Some references are invalid, unsupported or exceed the three-reference limit."};
 for(const m of hits){
  const p=parse?.(m[0])||[],ch=Number(m[2]),start=Number(m[3]),end=Number(m[5]||m[3]);
  if(p.length!==1||p[0].chapter!==ch||p[0].verse!==start||m[4]&&Number(m[4])!==ch||p[0].endChapter&&p[0].endChapter!==ch||(p[0].endVerse||start)!==end||end<start||end-start>19)
   return {error:"Reference must resolve exactly to a canonical same-chapter range of at most 20 verses: "+m[0]};
  const reference=p[0].book+" "+ch+":"+start+(end!==start?"-"+end:"");
  if(!refs.some(r=>r.reference===reference))refs.push({book:p[0].book,chapter:ch,start,end,reference});
 }
 return {refs,remainder:left};
}
function intersects(context,ref){
 const m=context.match(/^(.+) (\d+):(\d+)(?:-(\d+))?$/);return !!m&&m[1]===ref.book&&Number(m[2])===ref.chapter&&Number(m[3])<=ref.end&&Number(m[4]||m[3])>=ref.start;
}
function classify(q){
 if(/\b(grammar|grammatical|syntax|morphology|verb|noun|gender)\b/.test(q))return "grammar";
 if(/\b([gh]\d{1,5}|strongs|hebrew|greek|lemma|lexical|translate|translation|mean)\b/.test(q))return "lexical";
 if(/\b(quotation|quote|allusion|fulfill\w*|prophecy|typology|parallel)\b/.test(q))return "intertext";
 if(/\b(context|audience|speaker|argument|referent|interpretation|prooftext)\b/.test(q))return "context";
 return "general";
}
export function rankResearch(text,parse){
 const parsed=extractResearchRefs(text,parse);if(parsed.error)return parsed;
 const q=norm(parsed.remainder),t=tokens(q),intent=classify(q);
 const codes=[...new Set(q.match(/\b[gh]0*\d{1,5}\b/g)||[])].map(c=>c[0].toUpperCase()+Number(c.slice(1)));
 const matches=[];
 for(const r of indexed){
  if(codes.length&&(!r.codes.length||!codes.every(c=>r.codes.includes(c))))continue;
  const relevantRefs=parsed.refs.filter(ref=>r.contexts.some(c=>intersects(c,ref)));
  if(parsed.refs.length&&!relevantRefs.length)continue;
  const exact=r.search.filter(p=>phrase(q,p)&&p.length>=3);
  const overlap=[...t].filter(w=>r.terms.has(w));
  const anchor=relevantRefs.filter(ref=>r.anchors.some(a=>intersects(a,ref))).length;
  const codeMatch=codes.length>0;
  // A lone generic token cannot trigger a study. Exact curated phrase, exact
  // reference/occurrence or two distinctive matching terms are required.
  if(!exact.length&&!relevantRefs.length&&!codeMatch&&overlap.length<2)continue;
  let score=exact.length?30+Math.min(18,Math.max(...exact.map(p=>p.split(" ").length))*3):0;
  score+=overlap.reduce((n,w)=>n+weight(w),0)+relevantRefs.length*30+anchor*12+(codeMatch?40:0);
  if(intent==="grammar"&&r.kind==="grammar"||intent==="lexical"&&r.kind==="lexical"||intent==="intertext"&&r.domain==="intertext"||intent==="context"&&["hermeneutic","discourse"].includes(r.domain))score+=16;
  matches.push({row:r,score,reasons:[...(exact.length?["indexed phrase"]:[]),...(relevantRefs.length?["overlapping requested reference"]:[]),...(codeMatch?["exact Strong’s number"]:[]),...(overlap.length>=2?["matching topic terms"]:[])]});
 }
 matches.sort((a,b)=>b.score-a.score||a.row.key.localeCompare(b.row.key));
 const selected=matches.filter(x=>x.score>=matches[0]?.score*0.55).slice(0,MAX_ROWS);
 return {refs:parsed.refs,intent,candidates:selected,matched:matches.length};
}
function directEvidence(ref,bible,parse,intent){
 if(!bible)return null;
 let verses=retrieveCatalogRange(bible,ref.reference,parse);
 if(!verses?.length||verses.some(v=>v.translation!==bible.translation||!v.id||!v.text?.trim()||!bible.validate(v)))return null;
 const contextRequested=intent==="context"&&ref.start===ref.end;
 if(contextRequested){
  const nearby=n=>{const found=retrieveCatalogRange(bible,ref.book+" "+ref.chapter+":"+n,parse);return found?.length===1&&found[0].translation===bible.translation&&found[0].text?.trim()&&bible.validate(found[0])?found[0]:null;};
  for(let n=ref.start-1;n>=Math.max(1,ref.start-2);n--){const v=nearby(n);if(!v)break;verses.unshift(v);}
  for(let n=ref.end+1;n<=ref.end+2;n++){const v=nearby(n);if(!v)break;verses.push(v);}
 }
 return {key:"passage:"+ref.reference+(contextRequested?":context":""),domain:"scripture",title:ref.reference,contexts:[ref.reference,...(contextRequested&&verses.length>1?["Available adjacent verses: "+verses[0].reference+" to "+verses.at(-1).reference]:[])],observations:[],assessments:[],classification:"Requested Scripture only",limit:"Exact requested passage"+(contextRequested?" and bounded available neighboring verses, not a complete context assessment":"")+"; no indexed interpretation is asserted by this passage alone.",sourceIds:verses.map(v=>v.id),citations:verses};
}
function lookup(key){return indexed.find(r=>r.key===key);}
function evidenceFor(plan,bible,parse){
 const sections=[],missing=[];
 for(const candidate of plan.candidates){
  const data=sectionAnswer(candidate.row,bible,parse);
  if(!data)missing.push(candidate.row.key);else sections.push({...data,reasons:candidate.reasons});
 }
 for(const ref of plan.refs){
  const data=directEvidence(ref,bible,parse,plan.intent);
  if(!data)missing.push(ref.reference);else sections.push({...data,reasons:["exact requested Scripture"]});
 }
 return {sections,missing};
}
export function dynamicResearchAnswer(input,bible,parse){
 const route=routeDynamicResearch(input);if(!route)return null;
 const r={status:"insufficient indexed evidence",question:String(input).trim().slice(0,520),edition:bible?.translation||null,groups:[],sections:[],ledger:[],overlap:[],missing:[],qualification:scope};
 let citations=[],suggestions=DYNAMIC_EXAMPLES;
 if(route.error)r.missing.push(route.error);
 else {
  let plans=[];
  if(route.mode==="study"){
   const row=lookup(route.selector);if(row)plans=[{label:row.title,intent:"exact indexed study",refs:[],candidates:[{row,reasons:["exact study ID"]}],matched:1}];
   else r.missing.push("Unknown indexed study ID.");
  } else if(!route.parts.length||route.parts.length>2||route.parts.some(p=>!p.trim()))r.missing.push("Use one question or compare two topics with 'versus'.");
  else plans=route.parts.map(label=>({...rankResearch(label,parse),label}));
  for(const p of plans){
   if(p.error)r.missing.push(p.label+": "+p.error);
   else if(!p.candidates.length&&!p.refs.length)r.missing.push(p.label+": no sufficiently specific indexed match or exact reference.");
  }
  if(plans.length&&!r.missing.length){
   const all=new Map();
   for(const p of plans){
    const e=evidenceFor(p,bible,parse);
    if(e.missing.length)r.missing.push(p.label+": required evidence unavailable — "+e.missing.join(", "));
    for(const s of e.sections)all.set(s.key,s);
    r.groups.push({label:p.label,intent:p.intent,matched:p.matched,keys:e.sections.map(s=>s.key),note:p.refs.length&&!p.candidates.length?"No matching indexed annotation for the requested passage and topic; Scripture is shown without an interpretation.":null});
   }
   const ledger=ledgerFor([...all.values()]);
   if(!r.missing.length&&ledger&&ledger.citations.length<=MAX_VERSES){
    r.status=[...all.values()].some(s=>s.domain!=="scripture")?"indexed research leads":"requested Scripture only";
    r.sections=[...all.values()].map(({citations,...s})=>s);r.ledger=ledger.ledger;r.overlap=ledger.overlap;citations=ledger.citations;
    suggestions=[...all.keys()].filter(key=>!key.startsWith("passage:")).map(key=>"Research study "+key);
   }else{r.status="context unavailable";r.groups=[];if(!r.missing.length)r.missing.push("Evidence size or identity limit exceeded; narrow your request.");}
  }
 }
 return {text:["Dynamic biblical research","Status: "+r.status,r.groups.length?"Query: "+r.groups.map(g=>g.label).join(" versus "):"",...r.groups.map(g=>g.label+" — "+g.intent+"; "+g.keys.length+" selected section(s)"+(g.note?" — "+g.note:"")),...r.sections.flatMap(s=>[s.title+" — "+s.domain,"Selection: "+s.reasons.join(", "),...(s.observations||[]).filter(Boolean),...(s.classification?["Classification: "+s.classification]:[]),"Passages: "+s.contexts.join("; "),"Scope: "+s.limit]),...r.missing,r.ledger.length?"Evidence: "+r.ledger.length+" distinct verse(s), "+r.overlap.length+" shared between sections.":"",r.qualification].filter(Boolean).join("\n\n"),citations,suggestions:suggestions.length?suggestions:DYNAMIC_EXAMPLES,dynamicResearch:r};
}
// Fixture covers all indexed exact ranges plus a deliberately unindexed verse.
export function dynamicResearchFixture(edition="fixture"){
 const verses=new Map();
 function add(context){
  const m=context.match(/^(.+) (\d+):(\d+)(?:-(\d+))?$/);if(!m)throw Error("Invalid catalog range: "+context);
  for(let n=Number(m[3]);n<=Number(m[4]||m[3]);n++){const reference=m[1]+" "+m[2]+":"+n;verses.set(reference,{reference,id:edition+":"+reference,translation:edition,text:"fixture"});}
 }
 for(const row of indexed)for(const context of row.contexts)add(context);
 add("Romans 12:1-3");
 const canonical={psalm:"Psalms",ps:"Psalms",jn:"John",rom:"Romans",gen:"Genesis"};
 const parse=s=>{const m=s.match(/^(.+) (\d+):(\d+)(?:\s*[-–—]\s*(?:(\d+):)?(\d+))?$/);if(!m)return [];
  const book=canonical[m[1].toLowerCase()]||books.find(b=>b.toLowerCase()===m[1].toLowerCase());
  if(!book||!verses.has(book+" "+m[2]+":"+m[3]))return [];
  if(m[5]&&!verses.has(book+" "+(m[4]||m[2])+":"+m[5]))return [];
  return [{book,chapter:Number(m[2]),verse:Number(m[3]),...(m[5]?{endChapter:Number(m[4]||m[2]),endVerse:Number(m[5])}:{})}];};
 const bible={translation:edition,get:p=>{const v=verses.get(p.book+" "+p.chapter+":"+p.verse);return v?[v]:[];},validate:v=>verses.get(v.reference)===v};
 return {verses,bible,parse};
}
export function runPhase12OAudit(){
 const reports=[];const run=(stage,fn)=>{const cases=[];const check=(name,f)=>{try{cases.push({name,pass:!!f()})}catch(e){cases.push({name,pass:false,error:String(e.message||e)})}};fn(check);reports.push({stage,total:cases.length,passed:cases.filter(c=>c.pass).length,cases});};
 const f=dynamicResearchFixture(),ask=q=>dynamicResearchAnswer(q,f.bible,f.parse),question=q=>ask("Research question "+q);
 run("12O.1 dynamic catalog index",check=>{
  check("110 indexed studies",()=>indexed.length===110);
  check("five unique disciplines",()=>new Set(indexed.map(r=>r.domain)).size===5);
  for(const row of indexed){
   check(row.key+" unique",()=>indexed.filter(x=>x.key===row.key).length===1);
   check(row.key+" exact adapter",()=>{const r=ask("Research study "+row.key);return r.dynamicResearch.status==="indexed research leads"&&r.dynamicResearch.sections.length===1&&r.dynamicResearch.sections[0].key===row.key&&r.citations.length>0;});
  }
 });
 run("12O.2 question comprehension",check=>{
  for(const [q,key] of DYNAMIC_BENCHMARK)check(q,()=>question(q).dynamicResearch.sections.some(s=>s.key===key));
  check("case and punctuation normalized",()=>question("WHAT DOES THE HOLY SPIRIT BEING GOD MEAN?!").dynamicResearch.sections.some(s=>s.key==="theology:spirit-divine"));
  check("apostrophe normalization",()=>question("What is Abraham’s promise?").dynamicResearch.sections.some(s=>s.key==="theology:abraham"));
  check("normalized Strong's occurrence",()=>question("What does G03056 mean in Luke 8:11?").dynamicResearch.sections.some(s=>s.key==="semantic:logos-luke"));
  check("grammar intent",()=>rankResearch("grammar of John 10:30",f.parse).intent==="grammar");
  check("lexical intent",()=>rankResearch("Greek G3056",f.parse).intent==="lexical");
  check("intertext intent",()=>rankResearch("fulfillment prophecy",f.parse).intent==="intertext");
  check("context intent",()=>rankResearch("context of Romans 12:2",f.parse).intent==="context");
 });
 run("12O.3 dynamic selection and ranking",check=>{
  for(const [q,key] of DYNAMIC_BENCHMARK){
   const ranked=rankResearch(q,f.parse);check(q+" bounded ranked match",()=>ranked.candidates.some(c=>c.row.key===key)&&ranked.candidates.length<=MAX_ROWS&&ranked.candidates.every((c,i)=>c.reasons.length>0&&(!i||c.score<=ranked.candidates[i-1].score)));
  }
  check("specific code filters out mismatched words",()=>rankResearch("G3056 John 1:1",f.parse).candidates.every(x=>x.row.codes.includes("G3056")));
  check("reference limits notes to overlapping context",()=>rankResearch("John 10:30",f.parse).candidates.every(x=>x.row.contexts.some(c=>intersects(c,{book:"John",chapter:10,start:30,end:30}))));
  check("unrelated generic words not enough",()=>rankResearch("what did God say",f.parse).candidates.length===0);
  check("ranking deterministic",()=>JSON.stringify(rankResearch("faith without works",f.parse))===JSON.stringify(rankResearch("faith without works",f.parse)));
 });
 run("12O.4 dynamic Scripture retrieval",check=>{
  check("unindexed passage can be retrieved",()=>{const a=question("Romans 12:2");return a.dynamicResearch.status==="requested Scripture only"&&a.citations.length===1&&a.citations[0].reference==="Romans 12:2";});
  check("unindexed context includes adjacent available verses",()=>{const a=question("context of Romans 12:2");return a.citations.map(c=>c.reference).join(";")==="Romans 12:1;Romans 12:2;Romans 12:3"&&a.dynamicResearch.sections[0].observations.length===0;});
  check("exact user range",()=>{const a=question("Romans 12:1-3");return a.citations.length===3&&a.dynamicResearch.status==="requested Scripture only";});
  check("abbreviated reference",()=>question("Rom 12:2").citations.some(v=>v.reference==="Romans 12:2"));
  check("wrong chapter rejected",()=>!question("John 999:999").citations.length);
  check("unknown book rejected",()=>!question("Hezekiah 1:1").citations.length);
  check("cross chapter rejected",()=>!question("John 1:1-2:2").citations.length);
  check("oversize range rejected",()=>!question("John 1:1-90").citations.length);
  check("mixed valid invalid references withheld",()=>!question("John 1:1 and Hezekiah 1:1").citations.length);
  check("multiple exact verses",()=>{const a=question("Romans 12:1 and Romans 12:3");return a.citations.length===2;});
  check("more than three references rejected",()=>!question("John 1:1 John 1:2 John 1:3 John 1:4").citations.length);
 });
 run("12O.5 multi-topic comparison",check=>{
  for(const [q,left,right] of DYNAMIC_COMPARISONS){
   const a=question(q),r=a.dynamicResearch;
   check(q+" independent topic groups",()=>r.groups.length===2&&r.groups[0].keys.includes(left)&&r.groups[1].keys.includes(right));
   check(q+" ledger union",()=>a.citations.length===r.ledger.length&&new Set(a.citations.map(c=>c.id)).size===a.citations.length&&r.groups.every(g=>g.keys.every(k=>r.sections.some(s=>s.key===k))));
  }
  check("unknown comparison side withholds both",()=>!question("Compare Sabbath versus invisible unicorns").citations.length);
  check("incomplete compare rejected",()=>!question("Compare Sabbath versus").citations.length);
  check("too many topics rejected",()=>!question("Compare Sabbath versus preexistence versus faith").citations.length);
 });
 run("12O.6 evidence integrity and uncertainty",check=>{
  for(const [q] of DYNAMIC_BENCHMARK.slice(0,12)){
   const a=question(q),r=a.dynamicResearch;
   check(q+" source membership",()=>r.ledger.every(v=>r.sections.every(s=>s.sourceIds.includes(v.id)===v.sectionKeys.includes(s.key)))&&a.citations.every(v=>f.bible.validate(v)));
   check(q+" missing evidence withheld",()=>{const g=dynamicResearchFixture();g.verses.delete(a.citations[0].reference);const b=dynamicResearchAnswer("Research question "+q,g.bible,g.parse);return b.dynamicResearch.status==="context unavailable"&&!b.citations.length&&!b.dynamicResearch.sections.length;});
  }
  check("wrong edition withheld",()=>!dynamicResearchAnswer(DYNAMIC_EXAMPLES[0],{...f.bible,translation:"wrong"},f.parse).citations.length);
  check("invalid citations withheld",()=>!dynamicResearchAnswer(DYNAMIC_EXAMPLES[0],{...f.bible,validate:()=>false},f.parse).citations.length);
  check("no Bible withheld",()=>!dynamicResearchAnswer("Research question Sabbath",null,f.parse).citations.length);
  check("unknown concept not invented",()=>question("Interplanetary unicorn teleportation").dynamicResearch.status==="insufficient indexed evidence");
  check("specific unmatched code not guessed",()=>{const x=question("G99999 in John 1:1");return x.dynamicResearch.status==="requested Scripture only"&&x.dynamicResearch.groups[0].note.includes("No matching indexed annotation");});
  check("negative claim not adjudicated",()=>{const x=question("Does the Holy Spirit not exist? Holy Spirit is God");return x.dynamicResearch.qualification.includes("not an automated theological verdict")&&!x.dynamicResearch.sections.some(s=>s.synthesis);});
 });
 run("12O.7 drill-down and integration contract",check=>{
  for(const [q] of DYNAMIC_BENCHMARK.slice(0,18)){
   const a=question(q);check(q+" exact follow-up suggestion",()=>a.suggestions.some(s=>s.startsWith("Research study ")&&ask(s).dynamicResearch.sections.length===1));
   check(q+" scoped readable answer",()=>a.text.includes(scope)&&a.dynamicResearch.sections.every(s=>a.text.includes(s.title)&&s.limit));
  }
  for(const q of ["Research dossier sabbath","Research next","Research compare sabbath; theology:sabbath; hermeneutic:sabbath-scope","Show John 1:1","Theology christology preexistence","Hermeneutic context Filip","Semantic sense John 1:1; G3056","Intertext theme new-covenant","Cross study Nathan"])check("preserve "+q,()=>routeDynamicResearch(q)===null);
  check("invalid study ID",()=>!ask("Research study theology:invented").citations.length);
  check("length limit",()=>!ask("Research question "+"x".repeat(501)).citations.length);
 });
 run("12O.8 integrated dynamic benchmark",check=>{
  for(const q of DYNAMIC_EXAMPLES)check(q,()=>ask(q).citations.length>0);
  check("all notes are indexed study identities",()=>DYNAMIC_BENCHMARK.every(([q])=>question(q).dynamicResearch.sections.filter(s=>s.domain!=="scripture").every(s=>!!lookup(s.key))));
  check("topic-only unknown claim not presented as proof",()=>question("Prove Saturn is a biblical tribe").citations.length===0);
  check("same verse not counted twice across methods",()=>{const a=question("G3056 John 1:1");return a.dynamicResearch.overlap.length>0&&new Set(a.citations.map(v=>v.id)).size===a.citations.length;});
  check("empty input rejected",()=>!ask("Research question").citations.length);
  check("comparison shares evidence without merging group identity",()=>{const a=question("Compare new covenant versus new covenant");return a.dynamicResearch.groups.length===2&&new Set(a.citations.map(v=>v.id)).size===a.citations.length;});
 });
 return {reports,total:reports.reduce((n,r)=>n+r.total,0),passed:reports.reduce((n,r)=>n+r.passed,0),kind:"Catalog identity, natural-language retrieval, ranking, actual study-module composition, fixture citation and refusal checks; not independent scholarly review or free-form entailment."};
}
