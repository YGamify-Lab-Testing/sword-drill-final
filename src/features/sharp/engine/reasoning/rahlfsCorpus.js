// Rahlfs 1935 edition: separate from the Swete/OpenLXX text. Local files only.
const base=()=> (process.env.PUBLIC_URL||"")+"/sharp-corpus/lxx-rahlfs/";
export function rahlfsRequest(input){
 const m=String(input??"").trim().match(/^(?:rahlfs (?:text|morphology|interlinear)|lxx rahlfs (?:text|morphology|interlinear))\s+(.+?)\s+(\d+):([0-9]+[a-z]*(?:[-,][0-9]+[a-z]*)*)\s*\??$/i);
 if(!m)return null;
 return {book:m[1].trim().toLowerCase().replace(/\s+/g,"-"),ref:Number(m[2])+":"+m[3].toLowerCase()};
}
export function formatRahlfs(req,book,rows,manifest){
 const hits=rows.filter(r=>r.ref.toLowerCase().endsWith(" "+req.ref));
 const notes=["Rahlfs 1935 Greek Septuagint; Open Scriptorium morphology, CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/).","Source: https://github.com/OpenScriptorium/lxx-morph/blob/"+manifest.revision+"/db/seeds/lxx_morph/"+book.id+".json","Source-native numbering. Editorial/tool-assisted annotations, not independently verified; confidence is the source's assessment. No English alignment or Strong’s numbers inferred."];
 if(hits.length!==1)return {title:"Rahlfs reference unavailable",lines:[hits.length?"Ambiguous source reference; no reading selected.":"No exact source reference.",...notes]};
 const row=hits[0];
 return {title:row.ref+" — Rahlfs Septuagint",lines:[row.words.map(w=>w[0]).join(" "),...row.words.map(w=>w[0]+" — lemma "+(w[1]||"[unavailable]")+" — "+(w[3]||"[unavailable POS]")+" — "+(w[2]||"[no source parsing]")+" — confidence "+(w[4]||"[unavailable]")+" — "+(w[5]||"[source unavailable]")+(w[6]?" ("+w[6]+")":"")),...notes]};
}
export async function rahlfsAnswer(input){
 const req=rahlfsRequest(input);if(!req)return null;
 try{const m=await fetch(base()+"manifest.json",{credentials:"omit"});if(!m.ok)throw Error("Local manifest unavailable");const manifest=await m.json();if(manifest.license!=="CC-BY-4.0"||!Array.isArray(manifest.books))throw Error("Invalid Rahlfs manifest");const book=manifest.books.find(x=>x.id===req.book);if(!book)return {title:"Rahlfs book not installed",lines:["Installed books: "+manifest.books.map(x=>x.id).join(", "), "No external source queried."]};if(!/^[a-z0-9-]+$/.test(book.id))throw Error("Invalid book id");const r=await fetch(base()+book.id+".json",{credentials:"omit"});if(!r.ok)throw Error("Local book unavailable");const rows=await r.json();if(!Array.isArray(rows)||rows.length!==book.rows)throw Error("Source inventory mismatch");return formatRahlfs(req,book,rows,manifest);}catch(e){return {title:"Rahlfs lookup unavailable",lines:[String(e.message||e),"No text was inferred."]};}
}
