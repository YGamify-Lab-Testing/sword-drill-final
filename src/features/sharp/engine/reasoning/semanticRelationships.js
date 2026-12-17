import {SENSE_RECORDS} from "../../data/semanticSenses";
import {findLemma,findSense,semanticKey} from "./semanticSenses";
// Do not promote related glosses, shared spellings or dictionary numbers into universal synonymy.
export function compareSenses(term,first,second){
 if(!semanticKey(term))return {status:"insufficient indexed evidence",records:[],qualification:"Specify a lemma or Strong's identifier."};
 const a=findSense(first,term),b=findSense(second,term);
 if(a.length!==1||b.length!==1)return {status:"insufficient indexed evidence",records:[],qualification:"Missing annotations do not establish absence or a different meaning."};
 if(a[0].code!==b[0].code||a[0].language!==b[0].language)return {status:"different lexical identifiers",records:[a[0],b[0]],qualification:"Different identifiers do not establish either synonymy or opposition."};
 return {status:a[0].id===b[0].id?"same indexed occurrence":a[0].sense===b[0].sense?"same indexed contextual label":"different indexed contextual labels",records:[a[0],b[0]],qualification:"Shared lemma does not imply interchangeable glosses, identical referents or a theological conclusion. Labels are curated contextual observations."};
}
export function lemmaProfile(term){
 const rows=findLemma(term);return {status:rows.length?"indexed contextual profile":"no indexed profile",records:rows,qualification:"Selected occurrences only, not an exhaustive concordance, frequency estimate or dictionary definition."};
}
export function runRelationshipAudit(){const cases=[];const check=(name,f)=>{try{cases.push({name,pass:!!f()})}catch{cases.push({name,pass:false})}};
 for(const code of new Set(SENSE_RECORDS.map(r=>r.code))){const rows=findLemma(code);check(code+" two indexed senses",()=>rows.length===2);check(code+" contextual contrast",()=>compareSenses(code,rows[0].reference,rows[1].reference).status==="different indexed contextual labels");check(code+" reversed comparison",()=>compareSenses(code,rows[1].reference,rows[0].reference).records[0]===rows[1]);check(code+" identical occurrence",()=>compareSenses(code,rows[0].reference,rows[0].reference).status==="same indexed occurrence");}
 check("unknown lemma",()=>lemmaProfile("G99999").status==="no indexed profile");check("unknown reference",()=>compareSenses("G3056","John 1:1","John 99:99").status==="insufficient indexed evidence");check("cross-language gloss not a lemma",()=>lemmaProfile("know").records.length===0);check("missing term",()=>compareSenses("","John 1:1","Luke 8:11").status==="insufficient indexed evidence");check("not exhaustive",()=>lemmaProfile("G3056").qualification.includes("not an exhaustive"));check("no universal substitution",()=>compareSenses("G3056","John 1:1","Luke 8:11").qualification.includes("interchangeable glosses"));
 return {total:cases.length,passed:cases.filter(c=>c.pass).length,cases};}
