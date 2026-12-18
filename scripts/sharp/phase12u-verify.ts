import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {makeBible} from "../../src/features/sharp/adapters/bible";
import {parseReferences} from "../../src/features/sharp/engine/retrieval/references";
import {DYNAMIC_RESEARCH_INDEX} from "../../src/features/sharp/data/dynamicResearchIndex";
import {DYNAMIC_BENCHMARK} from "../../src/features/sharp/data/dynamicResearchBenchmark";
import {conversationalAnswer,createConversationSession} from "../../src/features/sharp/engine/reasoning/conversationalResearch";
import {discoverTheologicalSources,normalizeCrossref,reviewTheologicalSource,compareTheologicalReviews,SOURCE_FIXTURE,REVIEW_FIXTURE,BIAS_SIGNALS} from "../../src/features/sharp/engine/reasoning/theologicalSourceReview";
import {runPhase12UAudit} from "../../src/features/sharp/engine/reasoning/phase12uAudit";
async function main(){
 const audit=runPhase12UAudit();assert.equal(audit.total,431);assert.equal(audit.passed,audit.total,JSON.stringify(audit.reports));
 let networkChecks=0;
 const fixtureDate="2026-12-18";
 const candidates=await discoverTheologicalSources("John 1:1 textual criticism",{today:fixtureDate,fromYear:"2020",fetcher:async (url,opts)=>{const u=new URL(url);assert.equal(u.origin,"https://api.crossref.org");assert.equal(u.pathname,"/works");assert.equal(u.searchParams.get("filter"),"from-pub-date:2020-01-01");assert.equal(u.searchParams.get("query.bibliographic"),"John 1:1 textual criticism");assert.equal(opts.credentials,"omit");assert.equal(opts.redirect,"error");assert.ok(!u.searchParams.get("select")!.includes("abstract"));return {ok:true,text:async()=>JSON.stringify(SOURCE_FIXTURE)} as Response;}});
 assert.equal(candidates.length,2);networkChecks++;
 await assert.rejects(discoverTheologicalSources("x",{today:fixtureDate,fetcher:async()=>({ok:false,status:429} as Response)}));networkChecks++;
 await assert.rejects(discoverTheologicalSources("x",{today:fixtureDate,fromYear:"9999",fetcher:async()=>{throw Error("should not fetch");}}));networkChecks++;
 await assert.rejects(discoverTheologicalSources("x",{today:fixtureDate,fetcher:async()=>({ok:true,text:async()=>"{bad json"} as Response)}));networkChecks++;
 const reports=[];
 for(const edition of ["KJV","ASV","WEB","YLT"]){
  const bible=makeBible(JSON.parse(readFileSync("public/bibles/"+edition.toLowerCase()+".json","utf8")),edition);
  const cache=new Map(),cached={...bible,get:p=>{const k=JSON.stringify([p.book,p.chapter,p.verse,p.endChapter,p.endVerse]);if(!cache.has(k))cache.set(k,bible.get(p));return cache.get(k);}};
  const session=createConversationSession();
  let studies=0,questions=0,followups=0,comparisons=0,withheld=0,citations=0,sourceReviews=0,biasFlags=0;
  const run=q=>{const a=conversationalAnswer("Conversation "+q,cached,parseReferences,session)!;assert.equal(a.conversation.status,"verified bounded conversation",JSON.stringify({edition,q,gaps:a.conversation.gaps}));assert.ok(a.citations.every(v=>v.translation===edition&&bible.validate(v)));assert.ok(a.conversation.blocks.every(b=>b.sourceIds.every(id=>a.citations.some(v=>v.id===id))));assert.ok(a.conversation.history.length<=8);citations+=a.citations.length;return a;};
  for(const row of DYNAMIC_RESEARCH_INDEX){const a=run("ask study "+row.key);studies++;assert.deepEqual(run("repeat").citations,a.citations);followups++;const b=run("claim 1");assert.equal(b.conversation.blocks[0].text,a.conversation.blocks[0].text);followups++;}
  for(const [q] of DYNAMIC_BENCHMARK){run("ask "+q);questions++;}
  run("ask What does G3056 mean in John 1:1?");questions++;assert.equal(run("what about Luke 8:11?").conversation.resolvedQuery,"word G3056; Luke 8:11");followups++;
  run("sources");followups++;run("limits");followups++;
  const a=run("compare with study theology:incarnation");comparisons++;assert.deepEqual(run("repeat").citations,a.citations);followups++;assert.equal(run("claim 1").conversation.blocks[0].text,a.conversation.blocks[0].text);followups++;
  run("correct study theology:sabbath");followups++;assert.equal(session.current().query,"study theology:sabbath");
  for(const q of ["what about it","claim 999","what about Hezekiah 1:1","correct study unknown","repeat"]){const a=conversationalAnswer("Conversation "+q,cached,parseReferences,session)!;assert.notEqual(a.conversation.status,"verified bounded conversation");assert.equal(a.citations.length,0);withheld++;}
  const reviews=normalizeCrossref(SOURCE_FIXTURE,fixtureDate);
  const left=reviewTheologicalSource(reviews[0],REVIEW_FIXTURE,cached,parseReferences);
  const right=reviewTheologicalSource(reviews[1],{...REVIEW_FIXTURE,declaredPerspective:"fixture",method:"canonical",alternative:"",reportedSignals:Object.fromEntries(BIAS_SIGNALS.map(([id])=>[id,"Synthetic reviewer observation"]))},cached,parseReferences);
  for(const r of [left,right]){assert.equal(r.status,"review notes recorded; not verified interpretation");assert.ok(r.citations.every(v=>v.translation===edition&&bible.validate(v)));sourceReviews++;biasFlags+=r.flags.length;}
  assert.equal(left.flags.length,0);assert.equal(right.flags.length,7);assert.equal(compareTheologicalReviews(left,right).sharedVerseIds!.length,2);
  const missing={...cached,get:p=>cached.get(p).filter(v=>v.reference!=="John 1:1")};
  assert.equal(reviewTheologicalSource(reviews[0],REVIEW_FIXTURE,missing,parseReferences).status,"review withheld");withheld++;
  reports.push({edition,studies,questions,followups,comparisons,withheld,citations,sourceReviews,biasFlags,distinctReferenceLookups:cache.size});
 }
 console.log("PHASE12U_VERIFICATION "+JSON.stringify({structural:audit.passed,networkContractTests:networkChecks,stages:audit.reports.map(r=>({stage:r.stage,passed:r.passed,total:r.total})),reports}));
}
main().catch(e=>{console.error(e);process.exitCode=1;});
