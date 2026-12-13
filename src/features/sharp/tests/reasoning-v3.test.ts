import {test} from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {makeBible} from "../adapters/bible";
import {SharpEngine} from "../engine";
import {FACTS,CONTEXTS} from "../data/reasoningFacts";
import {COMPARISONS,CONDITIONALS} from "../data/reasoningStudies";
import {answerReasoning,pathBetween} from "../engine/reasoning";
import {parseReferences} from "../engine/retrieval/references";
import {applyReasoning} from "../engine/reasoning/bridge";
import {applyLexicalAlignment} from "../engine/reasoning/lexical";
const bible=makeBible(JSON.parse(fs.readFileSync("public/bibles/kjv.json","utf8")),"KJV");
test("every graph premise and study context resolves in the installed KJV pack",()=>{
 const refs=new Set([...FACTS.flatMap(f=>[f.reference,...((f as any).extraReferences||[])]),...CONTEXTS.flatMap(c=>c.slice(2)),...COMPARISONS.flatMap(c=>c.parts.flatMap(p=>p.refs)),...CONDITIONALS.flatMap(c=>c.refs)]);
 for(const ref of refs){const verses=parseReferences(ref).flatMap(p=>bible.get(p));assert(verses.length,ref);assert(verses.every(v=>bible.validate(v)),ref);}
});
test("parent and genealogy scopes do not become biological paternity",()=>{
 assert.equal(pathBetween("Abraham","Jesus","parent").length,0);
 assert(pathBetween("Abraham","Jesus","lineage","Matthew's genealogy").length);
 assert.equal(answerReasoning("Was Moses a descendant of David?")?.[0].kind,"insufficient");
 assert.match(answerReasoning("Was Jesus a descendant of Abraham?")![0].text,/not proof of biological paternity/);
});
test("novel graph reasoning and evidence validation through actual engine",()=>{
 const engine=new SharpEngine(bible);
 for(const [q,rule] of [
 ["How were Moses and Aaron related?","symmetric-sibling"],
 ["Was David a descendant of Abraham?","genealogy-transitivity"],
 ["Was Abraham a grandparent of Jacob?","two-generation-parent"],
 ["Was the resurrection after the crucifixion?","chronology-transitivity"],
 ["Who were the parents of Moses?","lookup-parent"],
 ["Where was Paul born?","lookup-bornAt"],
 ["Who succeeded Moses?","lookup-succeeded"],
 ["If Jesus is God why did he pray to the Father?","contextual-comparison"],
 ["If I lack wisdom what should I do?","conditional-reading"],
 ]){
  engine.reset();const a=engine.answer(q);
  assert(a.plan.reasoningSteps?.some(s=>s.rule===rule),q);
  const ids=new Set(a.plan.supportingEvidence.map(r=>r.id));
  assert(a.plan.primaryClaims.length,q);
  assert(a.plan.primaryClaims.every(c=>c.sourceIds.every(id=>ids.has(id))),q);
  assert(a.citations.every(v=>bible.validate(v)),q);
 }
});
test("unsupported relations are not rendered as a negative conclusion",()=>{
 const engine=new SharpEngine(bible);const a=engine.answer("Was Moses a descendant of David?");
 assert.equal(a.plan.responseType,"limitation");assert.match(a.text,/not evidence that the claim is false/);
});
test("compound query preserves separately supported conclusions",()=>{
 const a=answerReasoning("Who was Moses and where was Paul born?");
 assert.equal(a?.length,2);assert(a?.every(x=>x.facts.length));
});
test("missing premise cannot create an inference claim",()=>{
 const plan:any={responseType:"search",primaryClaims:[],supportingEvidence:[],missingInformation:[],interpretiveQualifications:[]};
 const q="Was Abraham a grandparent of Jacob?";
 applyReasoning(plan,{...bible,get:()=>[]},{resolvedQuestion:q,references:[],intents:[]},q);
 assert.equal(plan.primaryClaims.length,0);
});
test("lexical evidence requires the matching verse language and occurrence",()=>{
 const query:any={references:parseReferences("John 1:1"),intents:["GREEK_HEBREW_LOOKUP"]};
 const lexicon:any={available:true,search:(id:string)=>[{id:"lexicon:"+id,title:id,text:"test dictionary fixture",type:"lexicon"}]};
 const p:any={primaryClaims:[],supportingEvidence:[],missingInformation:[]};
 applyLexicalAlignment(p,bible,lexicon,query,"Greek G3056 John 1:1");
 assert(p.primaryClaims.some((c:any)=>c.text.includes("G3056")));
 applyLexicalAlignment(p,bible,lexicon,query,"Hebrew John 1:1");
 assert.equal(p.responseType,"limitation");assert.equal(p.primaryClaims.length,0);
});
