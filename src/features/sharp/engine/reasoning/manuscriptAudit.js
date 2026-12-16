import {manuscriptAnswer,routeManuscriptQuestion} from './manuscript';
import {TEXTUAL_STUDIES,MANUSCRIPTS} from '../../data/historicalIntelligence';
const parse=ref=>{const m=ref.match(/^(.+) (\d+):(\d+)$/);return m?[{book:m[1],chapter:Number(m[2]),verse:Number(m[3])}]:[];};
const fixture=(missing=[],invalid=[])=>({get:p=>{const reference=p.book+" "+p.chapter+":"+p.verse;return missing.includes(reference)?[]:[{id:reference,reference,text:"TEST FIXTURE",type:"scripture",translation:"TEST"}];},validate:v=>!invalid.includes(v.reference)});
export function runManuscriptAudit(){
 const cases=[];const check=(name,fn)=>{let pass=false;try{pass=Boolean(fn());}catch{}cases.push({name,pass});};
 const expected=[["Mark 16:9-20","The ending of Mark"],["John 7:53-8:11","The woman accused of adultery"],["John 1:18","John 1:18 — God or Son"],["1 John 5:7","1 John 5:7–8 — Comma Johanneum"],["Acts 8:37","Acts 8:37 — baptismal confession"],["Luke 22:43-44","Luke 22:43–44 — angel and agony"],["Matthew 24:36","Matthew 24:36 — nor the Son"],["Luke 23:34","Luke 23:34 — forgiveness prayer"],["1 Timothy 3:16","1 Timothy 3:16 — God or who"],["Deuteronomy 32:8","Deuteronomy 32:8 — sons of Israel or God"]];
 for(const [q,title] of expected)check("variant: "+q,()=>manuscriptAnswer("Textual variant "+q,fixture(),parse).text.startsWith(title));
 for(const name of ["Codex Sinaiticus","Codex Vaticanus","Codex Alexandrinus","Great Isaiah Scroll"])check("provenance: "+name,()=>{const a=manuscriptAnswer("Manuscript "+name,fixture(),parse);return a.text.startsWith(name)&&a.citations.length===0&&a.text.includes("no direct manuscript collation");});
 check("variant natural question",()=>routeManuscriptQuestion("What are the manuscript differences in John 1:18?")?.kind==="textual");
 check("provenance natural question",()=>routeManuscriptQuestion("What is Codex Sinaiticus?")?.kind==="manuscript");
 check("normal scripture lookup is not intercepted",()=>routeManuscriptQuestion("Show John 1:18")===null);
 check("unknown variant does not invent",()=>manuscriptAnswer("Textual variant Genesis 1:99",fixture(),parse).text.includes("No reviewed source record"));
 check("unknown manuscript does not invent",()=>manuscriptAnswer("Manuscript imaginary codex",fixture(),parse).citations.length===0);
 check("missing verse not manuscript evidence",()=>{const a=manuscriptAnswer("Textual variant Acts 8:37",fixture(["Acts 8:37"]),parse);return a.text.includes("does not demonstrate manuscript omission")&&!a.citations.length;});
 check("invalid citation not accepted",()=>{const a=manuscriptAnswer("Textual variant John 1:18",fixture([],["John 1:18"]),parse);return !a.citations.length&&a.text.includes("Unavailable");});
 check("cross chapter full coverage",()=>manuscriptAnswer("Textual variant John 7:53-8:11",fixture(),parse).citations.length===12);
 check("cross chapter missing verse reported",()=>{const a=manuscriptAnswer("Textual variant John 7:53-8:11",fixture(["John 8:5"]),parse);return a.citations.length===1&&a.text.includes("John 8:1-11")&&a.text.includes("Unavailable");});
 check("source labels and context disclaimer",()=>{const a=manuscriptAnswer("Textual variant John 1:18",fixture(),parse);return a.text.includes("Source:")&&a.text.includes("not manuscript transcriptions")&&a.citations.length===1;});
 check("unique IDs and sources",()=>{const rows=[...TEXTUAL_STUDIES,...MANUSCRIPTS];return new Set(rows.map(r=>r.id)).size===14&&rows.every(r=>r.url.startsWith("https://")&&r.source&&r.limits);});
 return {total:cases.length,passed:cases.filter(c=>c.pass).length,cases,kind:"Catalog routing, provenance labels and fixture citation checks; not verification of manuscript transcriptions."};
}
