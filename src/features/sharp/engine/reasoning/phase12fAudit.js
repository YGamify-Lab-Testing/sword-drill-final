import {runManuscriptAudit} from "./manuscriptAudit";
import {parallelExcerpt,scrollReadings,greekWitnesses,sourceComparison} from "./sourceComparison";
import {morphologyLookup,morphologyAnswer} from "./morphology";
import {compareTranscriptions,transcriptionAnswer} from "./transcriptionLab";
import {researchCoverage,coverageAnswer,canonNote} from "./manuscriptCoverage";

export function runPhase12FAudit(){
 const baseline=runManuscriptAudit(),cases=baseline.cases.map(c=>({...c,stage:"12F.1"}));
 const check=(stage,name,fn)=>{let pass=false;try{pass=Boolean(fn());}catch{}cases.push({stage,name,pass});};
 const includes=(r,s)=>!!r&&r.lines.some(x=>x.includes(s));
 check("12F.2","Genesis 4:8 Greek invitation",()=>includes(sourceComparison("Compare LXX and MT Genesis 4:8"),"Διέλθωμεν"));
 check("12F.2","Isaiah 7:14 distinct expressions",()=>includes(sourceComparison("Compare Septuagint with Masoretic text Isaiah 7:14"),"παρθένος")&&parallelExcerpt("Isaiah 7:14").mt==="העלמה");
 check("12F.2","Deuteronomy 32:8 excerpt",()=>includes(sourceComparison("LXX MT Deuteronomy 32:8"),"ἀγγέλων θεοῦ"));
 check("12F.2","Unsupported comparison refuses",()=>sourceComparison("LXX MT Genesis 99:1").title==="No aligned excerpt");
 check("12F.2","Ordinary passage lookup preserved",()=>sourceComparison("Show Genesis 4:8")===null);
 check("12F.3","Qumran Deuteronomy locus",()=>includes(sourceComparison("DSS Deuteronomy 32:8"),"4Q37")&&scrollReadings("Deuteronomy 32:8")[0].reading==="בני אלהים");
 check("12F.3","Isaiah light reading",()=>includes(sourceComparison("Qumran Isaiah 53:11"),"אור"));
 check("12F.3","Unsupported scroll locus",()=>includes(sourceComparison("DSS John 1:1"),"No reviewed"));
 check("12F.4","Original hand and corrector distinct",()=>greekWitnesses("John 1:18").filter(x=>x.witness==="Codex Sinaiticus").length===2&&includes(sourceComparison("Compare Greek witnesses in John 1:18"),"corrector"));
 check("12F.4","No inflated witness count",()=>includes(sourceComparison("Greek witnesses John 1:18"),"not independent"));
 check("12F.4","Unsupported Greek witness locus",()=>includes(sourceComparison("Greek witnesses John 3:16"),"No reviewed"));
 const m=[["John 10:30","ἕν","neuter singular"],["John 10:30","ἐσμεν","first-person plural"],["John 1:1","G2316","accusative"],["Genesis 1:1","ברא","Qal perfect"],["Isaiah 7:14","H5959","feminine singular"]];
 m.forEach(([r,w,p])=>check("12F.5",r+" "+w,()=>morphologyLookup(r,w).some(x=>x.parse.includes(p))));
 check("12F.5","Unknown verse not guessed",()=>!morphologyLookup("John 3:16","G2316").length);
 check("12F.5","Unknown word not guessed",()=>!morphologyLookup("John 10:30","G9999").length);
 check("12F.5","Same lemma, different forms",()=>morphologyLookup("John 1:1","G2316").length===2);
 check("12F.5","Morphology question routed",()=>includes(morphologyAnswer("Morphology John 10:30; ἕν"),"neuter"));
 check("12F.5","Verse lookup not intercepted",()=>morphologyAnswer("Show John 1:1")===null);
 const diffs=[["ὁ λόγος","ὁ λόγος",[2,0,0]],["μονογενὴς θεός","ὁ μονογενὴς υἱός",[1,1,2]],["בני ישראל","בני אלהים",[1,1,1]],["a b c","a c",[2,1,0]],["a","b",[0,1,1]],["a  b","a b",[2,0,0]],["ἕν","εν",[0,1,1]]];
 diffs.forEach(([a,b,e])=>check("12F.6","Align "+a+" / "+b,()=>{const r=compareTranscriptions(a,b);return [r.common,r.leftOnly,r.rightOnly].join()===e.join()&&r.operations.filter(x=>x.kind!=="right-only").map(x=>x.token).join(" ")===a.trim().replace(/\s+/g," ")&&r.operations.filter(x=>x.kind!=="left-only").map(x=>x.token).join(" ")===b.trim().replace(/\s+/g," ");}));
 ["","a ".repeat(151),"x".repeat(2001)].forEach((a,i)=>check("12F.6","Input boundary "+i,()=>{try{compareTranscriptions(a,"b");return false;}catch{return true;}}));
 check("12F.6","User text not authenticated",()=>includes(transcriptionAnswer("Compare transcriptions: a || b"),"Neither text was authenticated"));
 check("12F.6","Unrelated question not intercepted",()=>transcriptionAnswer("Show John 1:1")===null);
 const c=researchCoverage(),metrics=[["parallelPassages",3],["scrollPassages",2],["greekPassages",1],["greekWitnessNames",5],["witnessHandRecords",6],["morphologyRecords",12],["morphologyPassages",4],["completeTranscriptions",0],["profiles",4],["variantStudies",10]];
 metrics.forEach(([key,n])=>check("12F.7","Coverage "+key,()=> (Array.isArray(c[key])?c[key].length:c[key])===n));
 check("12F.7","Coverage command",()=>includes(coverageAnswer("Canon coverage"),"Complete manuscript transcriptions: 0"));
 check("12F.7","Normal query preserved",()=>coverageAnswer("Show John 1:1")===null);
 const canon=[["Canon profile Catholic","46 Old Testament"],["Canon profile Protestant","39 Old Testament"],["Manuscript contents Sinaiticus","Shepherd of Hermas"],["Canon profile Ethiopian","46 Old Testament groups and 35 New Testament groups"]];
 canon.forEach(([q,s])=>check("12F.7",q,()=>includes(canonNote(q),s)));
 check("12F.7","Canon query boundary",()=>canonNote("Show John 1:1")===null);
 // Independent cross-module assertions, including Unicode normalization and provenance boundaries.
 check("12F.8","Hebrew reading matches reported scroll gloss, not MT",()=>parallelExcerpt("Deuteronomy 32:8").mt!==scrollReadings("Deuteronomy 32:8")[0].reading);
 check("12F.8","Witness article variation is retained",()=>greekWitnesses("John 1:18").find(r=>r.witness==="P75").reading.startsWith("ὁ ")&&!greekWitnesses("John 1:18").find(r=>r.witness==="P66").reading.startsWith("ὁ "));
 check("12F.8","Unicode equivalent input",()=>compareTranscriptions("ἕν","ἕν".normalize("NFD")).common===1);
 check("12F.8","Different sources are labelled",()=>includes(sourceComparison("LXX MT Isaiah 7:14"),"Swete Greek edition")&&includes(sourceComparison("LXX MT Isaiah 7:14"),"Masoretic (WLC)"));
 check("12F.8","Manuscript contents do not determine inspiration",()=>includes(canonNote("Manuscript contents Sinaiticus"),"not a ruling about inspiration"));
 return {total:cases.length,passed:cases.filter(c=>c.pass).length,cases,kind:"Authored manuscript, source routing, scoped morphology, token alignment and coverage audits, including fixture evidence; not independent verification of every ancient reading."};
}
