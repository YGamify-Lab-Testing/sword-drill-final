import {PARALLEL_EXCERPTS,DSS_READINGS,GREEK_WITNESSES} from "../../data/phase12fSources";
const normalize=s=>String(s??"").normalize("NFC").trim().replace(/[?.!]+$/,"").replace(/\s+/g," ").toLowerCase();
const match=(rows,ref)=>rows.filter(r=>normalize(r.reference)===normalize(ref));
export function parallelExcerpt(ref){return match(PARALLEL_EXCERPTS,ref)[0]||null;}
export function scrollReadings(ref){return match(DSS_READINGS,ref);}
export function greekWitnesses(ref){return match(GREEK_WITNESSES,ref);}
export function sourceComparison(input){
 const q=String(input??"").trim().replace(/[?.!]+$/,"");
 const p=q.match(/^(?:compare (?:the )?(?:lxx|septuagint) (?:and|with|vs\.?) (?:the )?(?:mt|masoretic(?: text)?)|lxx mt|septuagint masoretic)\s+(.+)$/i);
 if(p){const r=parallelExcerpt(p[1]);return r?{title:"Septuagint / Masoretic — "+r.reference,lines:["Masoretic (WLC), "+r.mtRef+": "+r.mt+" — "+r.mtGloss,r.mtUrl,"Swete Greek edition, "+r.lxxRef+": "+r.lxx+" — "+r.lxxGloss,r.lxxUrl,r.note,"Selected source excerpts only; not complete verses, a manuscript collation or a verdict on originality."]}:{title:"No aligned excerpt",lines:["No reviewed MT/LXX pairing is installed for this passage. No wording was inferred."]};}
 const d=q.match(/^(?:dead sea scrolls|qumran|dss)\s+(.+)$/i);
 if(d){const rows=scrollReadings(d[1]);return {title:"Dead Sea Scrolls — "+d[1],lines:rows.length?rows.flatMap(r=>[r.witness+": "+r.reading+" — "+r.gloss,r.note,r.source,r.url,r.archive]):["No reviewed scroll reading for this reference. Missing data is not evidence of omission."]};}
 const w=q.match(/^(?:compare (?:greek )?witnesses(?: in| at)?|greek witnesses)\s+(.+)$/i);
 if(w){const rows=greekWitnesses(w[1]);return {title:"Greek witnesses — "+w[1],lines:rows.length?[...rows.flatMap(r=>[r.witness+" ("+r.hand+"): "+r.reading]),"Source: "+rows[0].source,rows[0].url,"Reported apparatus readings only; hands are separate, not independent manuscripts. No majority count or original wording is inferred."]:["No reviewed witness comparison for this passage."]};}
 return null;
}
