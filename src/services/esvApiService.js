export const ESV_TRANSLATION='ESV';
const endpoint='/api/esv';
const requests=new Map();
function stripCrosswayFormatting(text){return String(text||'').replace(/\s*\(ESV\)\s*$/i,'').replace(/\s+/g,' ').trim();}
export function parseNumberedVerses(passageText){
 const cleaned=stripCrosswayFormatting(passageText);
 const matches=[...cleaned.matchAll(/\[(\d+)\]\s*([\s\S]*?)(?=\[\d+\]|$)/g)];
 return matches.map(m=>({verse:Number(m[1]),text:stripCrosswayFormatting(m[2])})).filter(v=>v.verse>0&&v.text);
}
async function request(q,mode){
 const params=new URLSearchParams({q,...(mode==='search'?{mode}: {})});
 const url=endpoint+'?'+params.toString();
 if(requests.has(url))return requests.get(url);
 const pending=(async()=>{
   let response;
   try{response=await fetch(url,{headers:{Accept:'application/json'},cache:'no-store'});}catch(e){throw Error('Unable to connect to the ESV service. Check your internet connection.');}
   let data;try{data=await response.json();}catch(e){throw Error('ESV service is unavailable. Try again later.');}
   if(!response.ok)throw Error(data.error||'ESV request failed ('+response.status+').');
   return data;
 })();
 requests.set(url,pending);
 try{return await pending;}finally{requests.delete(url);}
}
// Configuration is resolved on the server, not by inspecting a browser-side token.
export function isEsvApiConfigured(){return true;}
export async function fetchEsvPassage(reference,options={}){
 const query=String(reference||'').trim();if(!query)return null;
 const data=await request(query,'text');
 const text=(data.passages||[]).map(stripCrosswayFormatting).filter(Boolean).join(' ');
 if(!text)throw Error('No ESV passage was returned for this reference.');
 const verses=(data.passages||[]).flatMap(parseNumberedVerses);
 return {reference:data.canonical||query,text:options.includePassageReferences?(data.canonical||query)+' '+text:text,translation:ESV_TRANSLATION,verses};
}
export async function getEsvVerseByReference(reference){return fetchEsvPassage(reference);}
export async function getEsvVersesRange(reference){return fetchEsvPassage(reference);}
export async function getEsvChapter(book,chapter){
 const singleChapterEnds={Obadiah:21,Philemon:25,'2 John':13,'3 John':15,Jude:25};
 const reference=book+' '+chapter+(Number(chapter)===1&&singleChapterEnds[book]?':1-'+singleChapterEnds[book]:'');
 const passage=await fetchEsvPassage(reference);
 if(!passage?.verses.length)throw Error('The ESV chapter returned no numbered verses.');
 return passage.verses;
}
export async function getEsvChapterRange(reference){return fetchEsvPassage(reference);}
export async function searchEsv(query){return request(String(query||'').trim(),'search');}
export default {ESV_TRANSLATION,fetchEsvPassage,getEsvVerseByReference,getEsvVersesRange,getEsvChapter,getEsvChapterRange,isEsvApiConfigured,searchEsv};
