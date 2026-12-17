export const EXTRA_TEXTS=[{"id":"enoch","name":"1 Enoch","slug":"1-enoch","chapters":108,"aliases":["1 enoch","i enoch","enoch"],"publication":"https://www.gutenberg.org/ebooks/77935"},{"id":"jubilees","name":"Jubilees","slug":"book-of-jubilees","chapters":50,"aliases":["jubilees","book of jubilees"],"publication":"https://ntarchive.org/works/charles-1902-book-of-jubilees/"},{"id":"tobit","name":"Tobit","slug":"book-of-tobit","chapters":14,"aliases":["tobit","book of tobit"],"publication":"https://www.kingjamesbibleonline.org/Apocrypha-Books/","edition":"Historical King James Apocrypha English text (U.S. public domain); uncorrected Scrollmapper copy."},{"id":"judith","name":"Judith","slug":"book-of-judith","chapters":16,"aliases":["judith","book of judith"],"publication":"https://www.kingjamesbibleonline.org/Apocrypha-Books/","edition":"Historical King James Apocrypha English text (U.S. public domain); uncorrected Scrollmapper copy."},{"id":"wisdom","name":"Wisdom of Solomon","slug":"wisdom-of-solomon","chapters":19,"aliases":["wisdom","wisdom of solomon"],"publication":"https://www.kingjamesbibleonline.org/Apocrypha-Books/","edition":"Historical King James Apocrypha English text (U.S. public domain); uncorrected Scrollmapper copy."},{"id":"sirach","name":"Sirach","slug":"book-of-sirach","chapters":51,"aliases":["sirach","ecclesiasticus","book of sirach"],"publication":"https://www.kingjamesbibleonline.org/Apocrypha-Books/","edition":"Historical King James Apocrypha English text (U.S. public domain); uncorrected Scrollmapper copy."}];
// Separately sourced unnumbered chapter; never manufacture a verse label.
const ENOCH_44="Also another phenomenon I saw in regard to the lightnings: how some of the stars arise and become lightnings and cannot part with their new form.";
const REV="271173ef8be658239edcb4fc753cd39d2b2731d3";

export function parseExtraText(raw){
 if(typeof raw!=="string"||raw.length>1000000||!/^# /m.test(raw))throw Error("Invalid source file.");
 const marks=[...raw.matchAll(/(?:\*\*)?\[(\d+):(\d+)([a-z]?)\](?:\*\*)?/gi)];
 if(!marks.length)throw Error("No source-numbered entries.");
 return marks.map((m,i)=>({chapter:Number(m[1]),verse:Number(m[2]),suffix:m[3].toLowerCase(),text:raw.slice(m.index+m[0].length,marks[i+1]?.index??raw.length).trim()}));
}
export function extraTextRequest(input){
 const m=String(input??"").trim().replace(/[?]+$/,"").match(/^(?:extra text|ethiopian text|read)\s+(1 enoch|i enoch|enoch|(?:book of )?jubilees|(?:book of )?tobit|(?:book of )?judith|wisdom(?: of solomon)?|(?:book of )?sirach|ecclesiasticus)\s+(\d+)(?::(\d+)([a-z]?))?$/i);
 if(!m)return null;
 return {source:EXTRA_TEXTS.find(x=>x.aliases.includes(m[1].toLowerCase())),chapter:Number(m[2]),verse:m[3]?Number(m[3]):null,suffix:(m[4]||"").toLowerCase()};
}
export function formatExtraText(req,raw){
 const rows=parseExtraText(raw),source=req.source;
 if(source.id==="enoch"&&req.chapter===44&&req.verse===null&&!rows.some(r=>r.chapter===44))return {title:"1 Enoch 44 — historical English source",lines:[ENOCH_44,"Unnumbered chapter in R. H. Charles (1917); no verse number assigned.","Source: https://www.gutenberg.org/cache/epub/77935/pg77935-images.html","Public domain in the United States; separate supplement to the Scrollmapper copy. Not a Ge'ez transcription."]};
 const selected=rows.filter(r=>r.chapter===req.chapter&&(req.verse===null||r.verse===req.verse&&(!req.suffix||r.suffix===req.suffix)));
 const ids=selected.map(r=>r.chapter+":"+r.verse+r.suffix),dups=new Set(ids.filter((x,i)=>ids.indexOf(x)!==i));
 const lines=!selected.length?["No matching entry in this digital copy; no text has been reconstructed."]:req.verse!==null&&dups.size?["Ambiguous duplicate source labels. All matching source entries are shown in source order; no single reading was selected.",...selected.map((r,i)=>ids[i]+" [source entry "+(i+1)+"] "+(r.text||"[Empty source entry]"))]:selected.map((r,i)=>ids[i]+(dups.has(ids[i])?" [duplicate source label]":"")+" "+(r.text||"[Empty source entry]"));
 return {title:source.name+" "+req.chapter+(req.verse===null?"":":"+req.verse+req.suffix)+" — historical English source",lines:[...lines,source.edition||"R. H. Charles historical English translation, public-domain source; uncorrected Scrollmapper digital copy.",source.id==="enoch"?"Scrollmapper lacks chapter 44; separately available as an unnumbered chapter from Charles (1917). Duplicate labels and out-of-order sections are retained.":"Expected edition chapters: 1–"+source.chapters+"; duplicate source labels and gaps are retained.","Digital source: https://github.com/scrollmapper/bible_databases_deuterocanonical/blob/"+REV+"/sources/en/"+source.slug+"/"+source.slug+".md",source.publication,"Not an authenticated Ge'ez manuscript or complete Ethiopian Bible. Check editorial numbering and transcription against the published edition."]};
}
export async function extraTextAnswer(input){
 const req=extraTextRequest(input);if(!req)return null;
 if(!Number.isSafeInteger(req.chapter)||req.chapter<1||req.chapter>req.source.chapters||req.verse!==null&&(!Number.isSafeInteger(req.verse)||req.verse<1))return {title:"Reference unavailable",lines:["Use source-native chapter and verse numbers."]};
 try{const r=await fetch((process.env.PUBLIC_URL||"")+"/sharp-corpus/"+req.source.id+".md",{credentials:"omit"});if(!r.ok)throw Error("Source unavailable");return formatExtraText(req,await r.text());}catch(e){return {title:"Reference unavailable",lines:[String(e.message||e),"No text was inferred."]};}
}
