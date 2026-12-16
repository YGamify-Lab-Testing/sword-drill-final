import {CLAIM_CASES,POSITION_STUDIES} from "../../data/claimStudies";
import {IDENTITIES} from "../../data/identityStudies";
import {compareExplanations,summarizeObservations} from "./evidenceLogic";

const normalize=s=>String(s||"").trim().toLowerCase().replace(/[’‘]/g,"'").replace(/[?.!]+$/,"").replace(/\s+/g," ").trim();
const exact=(rows,key,value)=>rows.find(r=>normalize(r[key])===normalize(value));
const command=(raw,pattern)=>raw.match(pattern)?.[1]?.trim();
export function routeCatalogStudy(question){
 const q=normalize(question);
 if(q==="compare explanations for suffering"||q==="evaluate the suffering pattern")return {kind:q.startsWith("compare")?"explanations":"pattern",row:{topic:"Suffering",ar:["Job 1:8-12","Job 1:13-22","John 9:1-3"],br:["Deuteronomy 28:15-24"]}};
 const claim=command(q,/^(?:investigate|evaluate|test) (?:the )?claim[: ]+(.+)$/)||command(q,/^is it true that (.+)$/);
 if(claim){const row=exact(CLAIM_CASES,"claim",claim);if(row)return {kind:"claim",row};if(/^(investigate|evaluate|test) /.test(q))return {kind:"claim",row:null};}
 const identity=command(q,/^(?:identify|investigate identity)[: ]+(.+)$/)||command(q,/^(?:who were the different people named|are there different people named|distinguish the people named) (.+)$/);
 if(identity){const row=exact(IDENTITIES,"name",identity);if(row)return {kind:"identity",row};if(!q.startsWith("identify"))return {kind:"identity",row:null};}
 const topic=command(q,/^(?:compare (?:positions|readings) (?:on|about)|what are the competing interpretations of)[: ]+(.+)$/);
 if(topic){const row=exact(POSITION_STUDIES,"topic",topic);return row?{kind:"positions",row}:{kind:"positions",row:null};}
 return null;
}
// Catalog ranges are same-chapter, independently resolved verse by verse; never accept partial retrieval.
export function retrieveCatalogRange(bible,reference,parse){
 const m=reference.match(/^([1-3]?\s*[A-Za-z][A-Za-z ]*?)\s+(\d+):(\d+)(?:-(\d+))?$/);
 if(!m)return null;
 const chapter=Number(m[2]),first=Number(m[3]),last=Number(m[4]||m[3]);
 if(chapter<1||first<1||last<first||last-first>79)return null;
 const verses=[];
 for(let n=first;n<=last;n++){
   const p=parse(m[1]+" "+chapter+":"+n);
   if(p.length!==1||p[0].chapter!==chapter||p[0].verse!==n||p[0].endChapter)return null;
   const v=bible.get(p[0]);
   if(v.length!==1||!bible.validate(v[0])||v[0].reference!==p[0].book+" "+chapter+":"+n)return null;
   verses.push(v[0]);
 }
 return verses;
}
function partsFor(route){
 const r=route.row;
 if(route.kind==="explanations"||route.kind==="pattern"){
   const observations=["Job's suffering despite the narrative's description of his upright character","The man born blind was not blind because of his or his parents' sin","The covenant warning connects disobedience with suffering"];
   const parts=[{text:observations[0]+".",refs:r.ar.slice(0,2)},{text:observations[1]+".",refs:[r.ar[2]]},{text:observations[2]+".",refs:r.br}];
   const hypothesis="All suffering is punishment for personal sin";
   if(route.kind==="pattern"){
     const scan=summarizeObservations([{ref:"Job 1:8-22",status:"counter"},{ref:"John 9:1-3",status:"counter"},{ref:r.br[0],status:"support"}]);
     return {title:r.topic,parts,conclusion:"For the hypothesis '"+hypothesis+"', the curated observations contain "+scan.support+" supporting-context label and "+scan.counter+" counterexample labels. "+scan.assessment+".",qualification:"Labels are editorial judgments; these passages are a selected sample, not a statistical estimate or exhaustive account of suffering."};
   }
   const ranked=compareExplanations(observations,[{name:hypothesis,coverage:Object.fromEntries(observations.map((o,i)=>[o,i===2?"explains":"conflicts"]))},{name:"Suffering may have more than one explanation",coverage:Object.fromEntries(observations.map(o=>[o,"explains"]))}]);
   return {title:r.topic,parts,conclusion:"Within this curated example, "+ranked[0].name+" has "+ranked[0].conflicts+" conflicts and "+ranked[0].explains+" explained observations; "+ranked[1].name+" has "+ranked[1].conflicts+" conflicts and "+ranked[1].explains+" explained observations.",qualification:"Ranking uses editorial coverage labels and prioritizes fewer conflicts. It is not proof of the best explanation in every situation or a probability calculation."};
 }
 if(route.kind==="claim")return {title:r.claim,parts:[{text:"Potential counterevidence to the claim: "+r.claim+". These passages should be examined before accepting the assertion.",refs:r.challenge},{text:"Context or related material requiring comparison.",refs:r.context}],conclusion:r.limit,qualification:"This is a curated claim investigation, not a definitive verdict. Reference availability does not prove entailment."};
 if(route.kind==="identity")return {title:r.name,parts:[{text:r.a+" — "+r.ac+".",refs:r.ar},{text:r.b+" — "+r.bc+".",refs:r.br}],conclusion:r.assessment,qualification:"A shared name or expression is not by itself evidence of identity; the listed candidates are not exhaustive."};
 return {title:r.topic,parts:[{text:"Reading or emphasis A: "+r.a+".",refs:r.ar},{text:"Reading or emphasis B: "+r.b+".",refs:r.br}],conclusion:r.limit,qualification:"These are textual research leads, not verified definitions of a denomination or a determination of which interpretation is correct."};
}
function refuse(plan,message){
 Object.assign(plan,{responseType:"limitation",failureReason:"INSUFFICIENT_EVIDENCE",primaryClaims:[],supportingEvidence:[],relatedEvidence:[],reasoningSteps:[],interpretiveQualifications:[],missingInformation:[message],confidenceLevel:"low",commandIds:[]});
}
export function applyCatalogStudy(plan,bible,raw,parse){
 const route=routeCatalogStudy(raw);if(!route)return false;
 if(!route.row){refuse(plan,"No exact reviewed "+route.kind+" record was found. Try Investigate claim All suffering is punishment for personal sin, Identify Nathan, or Compare positions on Sabbath. An unmatched claim is not established or refuted.");return true;}
 const study=partsFor(route),evidence=new Map(),claims=[],premises=[];
 for(const part of study.parts){
   const group=new Map();
   for(const reference of part.refs){
     const verses=retrieveCatalogRange(bible,reference,parse);
     if(!verses){refuse(plan,"The required reference "+reference+" is not fully available in the selected Bible edition. No conclusion was drawn.");return true;}
     for(const v of verses){group.set(v.id,v);evidence.set(v.id,v);}
     premises.push({text:part.text,reference,scope:"curated textual study"});
   }
   claims.push({text:part.text,sourceIds:[...group.keys()],claimType:"TEXTUAL_SUMMARY",supportStrength:"limited"});
 }
 if(evidence.size>80){refuse(plan,"The required evidence exceeds the local proof limit. Narrow the study.");return true;}
 const sourceIds=[...evidence.keys()];
 claims.push({text:study.conclusion,sourceIds,claimType:"INTERPRETATION",supportStrength:"limited"});
 Object.assign(plan,{resolvedQuestion:raw,responseType:"answer",primaryClaims:claims,supportingEvidence:[...evidence.values()],relatedEvidence:[],reasoningSteps:[{rule:"catalog-"+route.kind,kind:"editorial",conclusion:study.conclusion,sourceIds,premises}],interpretiveQualifications:[study.qualification],missingInformation:[],confidenceLevel:"low",commandIds:[]});
 delete plan.failureReason;
 return true;
}
