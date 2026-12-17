import manifest from "../../data/cntrCoverage.json";
import {GREEK_BOOKS} from "./corpusMorphology";
const names={"sinaiticus":"01","codex sinaiticus":"01","papyrus 1":"P1","papyrus 66":"P66","papyrus 75":"P75"};
export function cntrRequest(input){
 const m=String(input??"").trim().match(/^(?:manuscript text|cntr text)\s+(.+?)\s*;\s*(.+?)\s+(\d+):(\d+)\s*\??$/i);
 if(!m)return null;
 const id=names[m[1].toLowerCase()]||m[1].toUpperCase();
 const index=GREEK_BOOKS.findIndex(b=>b[0].toLowerCase()===m[2].toLowerCase());
 const ch=Number(m[3]),v=Number(m[4]);
 return {witness:manifest.witnesses.find(w=>w.id===id),code:index<0||ch<1||ch>999||v<1||v>999?null:String(index+40)+String(ch).padStart(3,"0")+String(v).padStart(3,"0"),reference:m[2]+" "+ch+":"+v};
}
export function formatCntr(req,raw){
 const rows=raw.split(/\r?\n/).filter(l=>l.startsWith(req.code+" ")||l===req.code);
 return {title:req.witness.name+" — "+req.reference+" (CNTR MES)",lines:[...(rows.length?rows:["No matching row in this source transcription; not a claim of deliberate omission."]),"Raw MES encoding retained: / line break; % damaged character; ^ missing character; ~ supplied word; = sacred-name abbreviation; x{…} original uncorrected reading. Consult source grammar for full notation.","Source: "+req.witness.source,"Copyright Alan Bunning and the Center for New Testament Restoration. CC BY-SA 4.0: https://creativecommons.org/licenses/by-sa/4.0/. Unmodified source rows; no reading inferred. This is the CNTR transcription, not the official Codex Sinaiticus Project XML."]};
}
export async function cntrAnswer(input){
 const req=cntrRequest(input);if(!req)return null;
 if(!req.witness||!req.code)return {title:"Manuscript lookup unavailable",lines:["Use Manuscript text <witness>; <NT book> <chapter>:<verse>. Installed witnesses: "+manifest.witnesses.map(w=>w.name+" ("+w.id+")").join(", ")]};
 try{const r=await fetch((process.env.PUBLIC_URL||"")+"/sharp-corpus/cntr/"+req.witness.id+".txt",{credentials:"omit"});if(!r.ok)throw Error("Local source unavailable");return formatCntr(req,await r.text());}catch(e){return {title:"Manuscript lookup unavailable",lines:[String(e.message||e),"No reading inferred."]};}
}
