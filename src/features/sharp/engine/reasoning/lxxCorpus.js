// Local edition data; no external runtime request. Preserve absent tags and source-native numbering.
const base=()=> (process.env.PUBLIC_URL||"")+"/sharp-corpus/lxx/";
const norm=s=>String(s).trim().toLowerCase().replace(/\s+/g," ");
const aliases={"psalm":"psalms","song of solomon":"song of songs","1 samuel":"1 kingdoms","2 samuel":"2 kingdoms","1 kings":"3 kingdoms","2 kings":"4 kingdoms"};
export function lxxRequest(input){
 const m=String(input??"").trim().match(/^(?:lxx text|lxx morphology|lxx interlinear|septuagint text|septuagint morphology)\s+(.+?)\s+(\d+):([0-9]+[a-z]*(?:[-,][0-9]+[a-z]*)*)\s*\??$/i);
 if(!m)return null;
 return {book:aliases[norm(m[1])]||norm(m[1]),ref:Number(m[2])+"."+m[3].toLowerCase()};
}
export function formatLxx(req,book,pack){
 const rows=pack.verses[req.ref];
 const notes=["OpenLXX / Swete edition, CC0-1.0. Edition reference numbering; not a diplomatic manuscript transcription.",book.source,"Snapshot: "+pack.revision,"Source annotations only; blank tags are not inferred."];
 if(!Array.isArray(rows)||!rows.length)return {title:"LXX reference unavailable",lines:["No exact source-native verse label; no text substituted.",...notes]};
 const text=pack.texts?.[req.ref]?.greek||rows.map(r=>r[1]+r[2]+r[3]).join(" ");
 const metadata=pack.texts?.[req.ref];
 if(metadata?.swete)notes.push("Swete printed reference: "+metadata.swete);
 if(metadata?.english)notes.push("English reference mapping: "+metadata.english);
 if(metadata?.literal)notes.push("OpenLXX literal English (source-generated, not necessarily reviewed): "+metadata.literal);
 return {title:book.name+" "+req.ref.replace(".",":")+" — Greek Septuagint",lines:[text,...rows.map(r=>r[2]+" — lemma "+(r[4]||"[unavailable]")+" — "+(r[5]||"[no Strong’s]")+" — "+(r[6]||"[no source morphology]")+(r[7]?" — source flags: "+r[7]:"")),...notes]};
}
export async function lxxAnswer(input){
 const req=lxxRequest(input);if(!req)return null;
 try{
 const m=await fetch(base()+"manifest.json",{credentials:"omit"});if(!m.ok)throw Error("Local LXX manifest unavailable.");
 const manifest=await m.json();
 if(manifest.license!=="CC0-1.0"||!Array.isArray(manifest.books))throw Error("Invalid local LXX manifest.");
 const book=manifest.books.find(b=>norm(b.name)===req.book||b.id===req.book);
 if(!book)return {title:"LXX book not installed",lines:["Installed source books: "+manifest.books.map(b=>b.name).join(", "),"No external source was queried."]};
 if(!/^[a-z0-9-]+$/.test(book.id))throw Error("Invalid source book.");
 const r=await fetch(base()+book.id+".json",{credentials:"omit"});if(!r.ok)throw Error("Local LXX book unavailable.");
 const pack=await r.json();if(pack.id!==book.id||pack.revision!==manifest.snapshot||!pack.verses)throw Error("Source pack does not match manifest.");
 return formatLxx(req,book,pack);
 }catch(e){return {title:"LXX lookup unavailable",lines:[String(e.message||e),"No reading was inferred."]};}
}
