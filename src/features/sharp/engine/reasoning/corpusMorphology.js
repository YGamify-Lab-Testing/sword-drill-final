// Licensed corpus sources, pinned to immutable revisions. Source files are fetched only for explicit corpus requests.
export const HEBREW_BOOKS=[["Genesis","Gen"],["Exodus","Exod"],["Leviticus","Lev"],["Numbers","Num"],["Deuteronomy","Deut"],["Joshua","Josh"],["Judges","Judg"],["Ruth","Ruth"],["1 Samuel","1Sam"],["2 Samuel","2Sam"],["1 Kings","1Kgs"],["2 Kings","2Kgs"],["1 Chronicles","1Chr"],["2 Chronicles","2Chr"],["Ezra","Ezra"],["Nehemiah","Neh"],["Esther","Esth"],["Job","Job"],["Psalms","Ps"],["Proverbs","Prov"],["Ecclesiastes","Eccl"],["Song of Solomon","Song"],["Isaiah","Isa"],["Jeremiah","Jer"],["Lamentations","Lam"],["Ezekiel","Ezek"],["Daniel","Dan"],["Hosea","Hos"],["Joel","Joel"],["Amos","Amos"],["Obadiah","Obad"],["Jonah","Jonah"],["Micah","Mic"],["Nahum","Nah"],["Habakkuk","Hab"],["Zephaniah","Zeph"],["Haggai","Hag"],["Zechariah","Zech"],["Malachi","Mal"]];
export const GREEK_BOOKS=[["Matthew","MAT"],["Mark","MAR"],["Luke","LUK"],["John","JOH"],["Acts","ACT"],["Romans","ROM"],["1 Corinthians","1CO"],["2 Corinthians","2CO"],["Galatians","GAL"],["Ephesians","EPH"],["Philippians","PHP"],["Colossians","COL"],["1 Thessalonians","1TH"],["2 Thessalonians","2TH"],["1 Timothy","1TI"],["2 Timothy","2TI"],["Titus","TIT"],["Philemon","PHM"],["Hebrews","HEB"],["James","JAM"],["1 Peter","1PE"],["2 Peter","2PE"],["1 John","1JO"],["2 John","2JO"],["3 John","3JO"],["Jude","JUD"],["Revelation","REV"]];
export const BUNDLED_BOOKS=["Ruth","Jonah","Obad","PHM","2JO","3JO","JUD","JOH","GAL","EPH","PHP","COL","1TH","2TH","1TI","2TI","TIT","JAM","1PE","2PE","1JO","MAT","MAR","LUK","ACT","ROM","1CO","2CO","HEB","REV","Gen","Nah","Hab","Zeph","Hag","Mal","Esth","Eccl","Song","Lam","Hos","Joel","Amos","Mic","Ezra","Neh","Prov","Dan","Zech","Exod","Lev","Num","Deut","Josh","Judg","1Sam","2Sam","1Kgs","2Kgs","1Chr","2Chr","Job","Ps","Isa","Jer","Ezek"];
const H="db6c5c9b46b8f39346f10915ddb1a70dcd429901",G="ec71074459e13b7ef9c3831fcc804d5e364f2dfc";

const root="https://raw.githubusercontent.com/";
const catalog=[...HEBREW_BOOKS.map(([book,id])=>({book,id,kind:"hebrew",file:id+".xml",url:root+"openscriptures/morphhb/"+H+"/wlc/"+id+".xml"})),...GREEK_BOOKS.map(([book,id])=>({book,id,kind:"greek",file:id+".csv",url:root+"byztxt/byzantine-majority-text/"+G+"/editions/rp2018-2023/csv/strongs/with-parsing/"+id+".csv"}))];
export const corpusCatalog=()=>catalog.map(x=>({...x,bundled:BUNDLED_BOOKS.includes(x.id)}));
export function corpusRequest(input){
 const m=String(input??"").trim().match(/^(?:corpus morphology|corpus text)\s+([1-3]?\s*[A-Za-z][A-Za-z ]*?)\s+(\d+):(\d+)(?:\s*;\s*(.+?))?\s*[?]?$/i);
 if(!m)return null;
 const name=m[1].toLowerCase()==="psalm"?"psalms":m[1].toLowerCase();
 return {source:catalog.find(x=>x.book.toLowerCase()===name)||null,chapter:Number(m[2]),verse:Number(m[3]),filter:(m[4]||"").trim(),request:m[0]};
}
const attr=(s,k)=>s.match(new RegExp("(?:^|\\s)"+k+'="([^"]*)"'))?.[1]||"";
const decode=s=>s.replace(/&amp;/g,"&").replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"').replace(/&apos;/g,"'");
export function getHebrewSourceBlock(xml,id,chapter,verse){
 if(typeof xml!=="string"||xml.length>6000000||!xml.includes("<osis")||!xml.trim().endsWith("</osis>"))throw Error("Invalid or truncated OSHB source.");
 const wanted=id+"."+chapter+"."+verse,blocks=[...xml.matchAll(/<verse\b([^>]*)>([\s\S]*?)<\/verse>/g)].filter(m=>attr(m[1],"osisID")===wanted);
 return blocks.length===1?{raw:blocks[0][0],body:blocks[0][2]}:null;
}
export function parseHebrewVerse(xml,id,chapter,verse){
 const block=getHebrewSourceBlock(xml,id,chapter,verse);
 if(!block)return null;
 const result=[];
 // Preserve original code points, morpheme separators and separately marked qere/ketiv.
 const body=block.body,notes=[...body.matchAll(/<note\b[^>]*>[\s\S]*?<\/note>/g)].map(m=>m[0]);
 const read=(part,variant=false)=>{for(const w of part.matchAll(/<w\b([^>]*)>([\s\S]*?)<\/w>/g)){const sourceMarkup=w[2];const segments=[...sourceMarkup.matchAll(/<seg type="(x-small|x-large|x-suspended)">([^<>]*)<\/seg>/g)].map(m=>({type:m[1],text:decode(m[2])}));const form=sourceMarkup.replace(/<seg type="(?:x-small|x-large|x-suspended)">([^<>]*)<\/seg>/g,"$1");if(/<[^>]+>/.test(form))throw Error("Unsupported embedded word markup; no parse inferred.");const lemma=attr(w[1],"lemma"),morph=attr(w[1],"morph"),wordId=attr(w[1],"id");if(!form||!lemma||!morph||!wordId)throw Error("Incomplete source token.");result.push({form:decode(form),lemma,morph,id:wordId,segments,sourceMarkup,reading:variant?"variant note":attr(w[1],"type")==="x-ketiv"?"ketiv":"main text"});}};
 read(body.replace(/<note\b[^>]*>[\s\S]*?<\/note>/g,""));notes.forEach(n=>read(n,true));
 if(!result.length||new Set(result.map(r=>r.id)).size!==result.length)throw Error("No unique source tokens.");
 return result;
}
export function parseGreekVerse(csv,chapter,verse){
 if(typeof csv!=="string"||csv.length>2000000||!csv.startsWith("chapter,verse,text"))throw Error("Invalid Robinson-Pierpont CSV.");
 const lines=csv.split(/\r?\n/).slice(1).filter(l=>l.startsWith(chapter+","+verse+","));
 if(lines.length!==1)return null;
 const raw=lines[0].slice((chapter+","+verse+",").length);
 if(!raw.trim())return {raw,tokens:[],empty:true};
 const tokens=[];const re=/(\p{Script=Greek}[\p{Script=Greek}\p{M}]*)((?:\s+\d+(?:\s+\d+)*\s+\{[A-Z0-9-]+\})+)/gu;
 let cursor=0,match;while((match=re.exec(raw))!==null){if(raw.slice(cursor,match.index).trim())return {raw,tokens:null,empty:false};const analyses=[...match[2].matchAll(/(\d+(?:\s+\d+)*)\s+\{([A-Z0-9-]+)\}/g)].map(a=>({strongs:a[1].split(/\s+/).map(n=>"G"+n),morph:a[2]}));if(!analyses.length)return {raw,tokens:null,empty:false};tokens.push({form:match[1],strongs:[...new Set(analyses.flatMap(a=>a.strongs))],morph:analyses.length===1?analyses[0].morph:null,analyses});cursor=re.lastIndex;}
 // Raw source always retained. Irregular source tags are not guessed or discarded.
 if(raw.slice(cursor).trim()||!tokens.length)return {raw,tokens:null,empty:false};
 return {raw,tokens,empty:false};
}
const cache=new Map();
async function loadBook(s){
 if(cache.has(s.id)){const v=cache.get(s.id);cache.delete(s.id);cache.set(s.id,v);return v;}
 const url=BUNDLED_BOOKS.includes(s.id)?(process.env.PUBLIC_URL||"")+"/sharp-corpus/"+s.file:s.url;
 const response=await fetch(url,{credentials:"omit",redirect:"follow"});if(!response.ok)throw Error("Source download unavailable (HTTP "+response.status+").");
 const text=await response.text();if(text.length>6000000)throw Error("Source file exceeds the local limit.");
 cache.set(s.id,text);if(cache.size>4)cache.delete(cache.keys().next().value);return text;
}
export function formatCorpusVerse(req,raw){
 const s=req.source;const provenance=s.kind==="hebrew"?["Original work of the Open Scriptures Hebrew Bible available at https://github.com/openscriptures/morphhb","WLC text: public domain; lemma and morphology annotations: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source revision "+H,"Codes: https://hb.openscriptures.org/parsing/HebrewMorphologyCodes.html","Source-native Hebrew versification; may differ from English Bible numbering. Hebrew diacritics and source separators preserved. Variant-note tokens are separately labelled."]:["Robinson-Pierpont 2018 with 2023 adjustments, public-domain released source (unaccented parsed CSV). Revision "+G,"Source: https://github.com/byztxt/byzantine-majority-text","Parsing-code documentation: https://github.com/byztxt/robinson-documentation","This is an edited Greek text, not an individual manuscript transcription."];
 const title=s.book+" "+req.chapter+":"+req.verse+" — "+(s.kind==="hebrew"?"OSHB / WLC":"Robinson-Pierpont");
 let lines=[];
 if(s.kind==="hebrew"){
  const block=getHebrewSourceBlock(raw,s.id,req.chapter,req.verse);
  if(!block)lines=["Reference not uniquely present in this source. No reading inferred."];
  else{
   let rows;
   try{rows=parseHebrewVerse(raw,s.id,req.chapter,req.verse);}catch(e){lines=["Irregular Hebrew token structure; exact source XML follows without inferred grammatical parsing.",block.raw];}
   if(rows){const f=req.filter.toLowerCase();const hits=rows.filter(r=>!f||r.form===req.filter||r.lemma.toLowerCase()===f||r.morph.toLowerCase()===f||(/^h\d+$/i.test(f)&&r.lemma.split("/").some(x=>x.split(" ")[0]===f.slice(1))));lines=hits.length?hits.map(r=>r.form+" — lemma "+r.lemma+" — "+r.morph+" ["+r.reading+"] (ID "+r.id+")"+(r.segments.length?" [source scribal marks: "+r.segments.map(s=>s.type+" "+s.text).join("; ")+"]":"")):["No exact matching source token."];}
  }
 }
 else{const r=parseGreekVerse(raw,req.chapter,req.verse);if(!r)lines=["Reference not uniquely present in this source."];else if(r.empty)lines=["The source edition contains an explicitly empty row at this reference. This is not a manuscript omission claim."];else if(r.tokens===null)lines=["Irregular source token structure; exact source row follows without inferred parsing.",r.raw];else{const f=req.filter.toLowerCase();const hits=r.tokens.filter(x=>!f||x.form===req.filter||x.strongs.some(n=>n.toLowerCase()===f)||x.analyses.some(a=>a.morph.toLowerCase()===f));lines=hits.length?hits.map(x=>x.form+" — "+x.analyses.map(a=>a.strongs.join("/")+" — "+a.morph).join(" OR ")+(x.analyses.length>1?" [source alternatives; no selection inferred]":"")):["No exact matching source token."];}}
 return {title,lines:[...lines,...provenance,s.url,"Source annotations are reproduced as data, not independently generated grammatical analyses."]};
}
export async function corpusAnswer(input){
 const req=corpusRequest(input);if(!req)return null;
 if(!req.source||!Number.isSafeInteger(req.chapter)||!Number.isSafeInteger(req.verse)||req.chapter<1||req.verse<1)return {title:"Corpus lookup unavailable",lines:["Specify a book and source-native chapter and verse."]};
 try{return formatCorpusVerse(req,await loadBook(req.source));}catch(e){return {title:"Corpus lookup unavailable",lines:[String(e.message||e),"No source reading was inferred or substituted."]};}
}
