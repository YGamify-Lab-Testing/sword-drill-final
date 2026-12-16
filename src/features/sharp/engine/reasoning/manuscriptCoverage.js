import {PARALLEL_EXCERPTS,DSS_READINGS,GREEK_WITNESSES} from "../../data/phase12fSources";
import {MORPHOLOGY} from "./morphology";
import {MANUSCRIPTS,TEXTUAL_STUDIES} from "../../data/historicalIntelligence";
export function researchCoverage(){
 const unique=a=>[...new Set(a)];
 return {parallelPassages:unique(PARALLEL_EXCERPTS.map(r=>r.reference)),scrollPassages:unique(DSS_READINGS.map(r=>r.reference)),greekPassages:unique(GREEK_WITNESSES.map(r=>r.reference)),greekWitnessNames:unique(GREEK_WITNESSES.map(r=>r.witness)),witnessHandRecords:GREEK_WITNESSES.length,morphologyPassages:unique(MORPHOLOGY.map(r=>r.reference)),morphologyRecords:MORPHOLOGY.length,variantStudies:TEXTUAL_STUDIES.length,profiles:MANUSCRIPTS.map(r=>({name:r.title,date:r.date,source:r.url})),completeTranscriptions:0,qualification:"Coverage describes installed research records, not historical manuscript survival or the canon of any community. No complete ancient manuscript transcription is installed in this module."};
}
export function coverageAnswer(input){
 if(!/^(?:manuscript coverage|canon coverage|textual research coverage)[?.!]*$/i.test(String(input??"").trim()))return null;
 const c=researchCoverage();
 return {title:"Installed manuscript research coverage",lines:["MT/LXX excerpts: "+c.parallelPassages.join("; "),"Qumran reported readings: "+c.scrollPassages.join("; "),"Greek witness comparisons: "+c.greekPassages.join("; ")+"; "+c.greekWitnessNames.length+" named manuscripts and "+c.witnessHandRecords+" hand-specific records.","Morphological annotations: "+c.morphologyRecords+" across "+c.morphologyPassages.length+" verses.","Textual variant summaries: "+c.variantStudies,"Provenance profiles: "+c.profiles.map(r=>r.name).join("; "),"Complete manuscript transcriptions: "+c.completeTranscriptions,c.qualification,"The app's installed English canon or translation is not a reconstruction of Sinaiticus, the Septuagint or an Ethiopian canon."]};
}
