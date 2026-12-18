import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {makeBible} from "../../src/features/sharp/adapters/bible";
import {parseReferences} from "../../src/features/sharp/engine/retrieval/references";
import {integratedAnswer} from "../../src/features/sharp/engine/reasoning/integratedAnswer";
import {CORPUS,corpusLookup,corpusCompare,checkCorpusSource,runCorpusAudit} from "../../src/features/sharp/engine/reasoning/scholarlyCorpus";
async function main(){
 const audit=runCorpusAudit();assert.equal(audit.passed,audit.total,JSON.stringify(audit.reports));let network=0;
 for(const r of CORPUS){
  let fetched=false;
  const x=await checkCorpusSource(r.id,async(url,opts)=>{fetched=true;const u=new URL(url);assert.equal(u.origin,"https://api.crossref.org");assert.equal(decodeURIComponent(u.pathname),"/works/"+r.doi);assert.equal(opts.redirect,"error");assert.equal(opts.credentials,"omit");return {ok:true,text:async()=>JSON.stringify({message:{DOI:r.doi,title:[r.title],author:[{family:r.author}],"container-title":[r.venue],published:{"date-parts":[[r.year]]},license:r.license?[{URL:r.license}]:[]}})} as Response;});
  assert.equal(x.eligible,!!r.doi,JSON.stringify(x));assert.equal(fetched,!!r.doi);network++;
 }
 const r=CORPUS[0];const failure=await checkCorpusSource(r.id,async()=>({ok:false,status:429} as Response));assert.equal(failure.eligible,false);network++;
 const mismatch=await checkCorpusSource(r.id,async()=>({ok:true,text:async()=>JSON.stringify({message:{DOI:"10.1000/mismatch",title:["Other"]}})}) as Response);assert.equal(mismatch.eligible,false);network++;
 await assert.rejects(checkCorpusSource("invalid",async()=>{throw Error("must not fetch")}));network++;
 const reports=[];
 for(const edition of ["KJV","ASV","WEB","YLT"]){
  const bible=makeBible(JSON.parse(readFileSync("public/bibles/"+edition.toLowerCase()+".json","utf8")),edition);
  const cache=new Map(),cached={...bible,get:p=>{const k=JSON.stringify([p.book,p.chapter,p.verse,p.endChapter,p.endVerse]);if(!cache.has(k))cache.set(k,bible.get(p));return cache.get(k);}};
  const before=integratedAnswer("Answer John 1:1",cached,parseReferences);
  let anchored=0,citations=0,withheld=0;
  for(const s of CORPUS){
   for(const ref of s.refs){
    const out=corpusLookup(ref,cached,parseReferences);
    assert.ok(out.notes.some(n=>n.id===s.id),JSON.stringify({edition,ref,id:s.id,out}));
    assert.ok(out.citations.length&&out.citations.every(v=>v.translation===edition&&bible.validate(v)));anchored++;citations+=out.citations.length;
   }
  }
  const shared=corpusLookup("Romans 9:22",cached,parseReferences);assert.equal(shared.notes.length,3);assert.equal(shared.citations.length,1);
  assert.ok(corpusCompare("rom-election","rom-vessels").contrast);
  for(const ref of ["John 1:2","Romans 12:2","Genesis 999:1","John 1:1 and something else"]){assert.equal(corpusLookup(ref,cached,parseReferences).notes.length,0);withheld++;}
  const missing={...cached,get:p=>cached.get(p).filter(v=>v.reference!=="John 1:14")};const o=corpusLookup("John 1:1",missing,parseReferences);assert.equal(o.notes.length,0);assert.equal(o.withheld.length,1);withheld++;
  assert.deepEqual(integratedAnswer("Answer John 1:1",cached,parseReferences),before);
  reports.push({edition,anchored,citations,withheld,shared:shared.notes.length,baselineUnchanged:true});
 }
 console.log("PHASE12W_VERIFICATION "+JSON.stringify({structural:audit.passed,networkContractTests:network,sources:CORPUS.length,stages:audit.reports.map(({stage,total,passed})=>({stage,total,passed})),reports}));
}
main().catch(e=>{console.error(e);process.exitCode=1;});
