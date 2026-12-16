import {findHistoricalStudy} from "../../data/historicalIntelligence";
import {retrieveCatalogRange} from "./catalogStudy";
// An editorial source record is never a manuscript collation or a Bible translation.
export function routeManuscriptQuestion(input){
 const q=String(input??"").trim().replace(/[?.!]+$/,"");
 const explicit=q.match(/^(textual variant|manuscript|archaeology)\s+(.+)$/i);
 if(explicit)return {kind:explicit[1].toLowerCase()==="textual variant"?"textual":explicit[1].toLowerCase(),query:explicit[2]};
 const variant=q.match(/^(?:what (?:is|are) the (?:textual variant|textual variants|manuscript differences) (?:in|at|of)|compare (?:the )?(?:manuscript readings|textual variants) (?:in|at|of))\s+(.+)$/i);
 if(variant)return {kind:"textual",query:variant[1]};
 const ms=q.match(/^(?:what is|tell me about)\s+(?:the )?(codex (?:sinaiticus|vaticanus|alexandrinus)|great isaiah scroll)$/i);
 return ms?{kind:"manuscript",query:ms[1]}:null;
}
export function manuscriptAnswer(input,bible,parse){
 const route=routeManuscriptQuestion(input);if(!route)return null;
 const s=findHistoricalStudy(route.kind,route.query);
 const suggestions=["Manuscript Codex Sinaiticus","Textual variant John 1:18","Textual variant Deuteronomy 32:8"];
 if(!s)return {text:"No reviewed source record matches this request. No manuscript reading was inferred.",citations:[],suggestions};
 const citations=new Map(),missing=[];
 for(const reference of s.refs){
   // Cross-chapter range split must be explicit; never silently accept a partial range.
   const ranges=reference==="John 7:53-8:11"?["John 7:53","John 8:1-11"]:[reference];
   for(const range of ranges){
     const vs=retrieveCatalogRange(bible,range,parse);
     if(!vs){missing.push(range);continue;}
     for(const v of vs)citations.set(v.id,v);
   }
 }
 const lines=[s.title,s.date||"",s.language||"",s.observation,...(s.readings||[]).map(r=>r.label+": "+r.text+" — "+r.gloss),s.limits,"Source: "+s.source,s.url,s.refs.length?"Scripture context references: "+s.refs.join("; "):"",missing.length?"Unavailable in the selected local edition: "+missing.join("; ")+". This does not demonstrate manuscript omission.":"",citations.size?"The displayed Bible citations are contextual evidence from the installed translation, not manuscript transcriptions.":"","Evidence level: curated source summary; no direct manuscript collation."];
 return {text:lines.filter(Boolean).join("\n\n"),citations:[...citations.values()].slice(0,80),suggestions};
}
