import {runConversationAudit} from "./conversationalResearch.js";
import {runSourceAudit} from "./theologicalSourceReview.js";
export function runPhase12UAudit(){
 const reports=[],run=(stage,fn)=>{const cases=[];fn((name,f)=>{try{cases.push({name,pass:!!f()});}catch(e){cases.push({name,pass:false,error:String(e.message||e)});}});reports.push({stage,cases,total:cases.length,passed:cases.filter(c=>c.pass).length});};
 runConversationAudit(run);runSourceAudit(run);
 return {reports,total:reports.reduce((n,r)=>n+r.total,0),passed:reports.reduce((n,r)=>n+r.passed,0)};
}
