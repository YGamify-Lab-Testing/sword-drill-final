import {test} from "node:test";
import assert from "node:assert/strict";
import {STUDY_RULES,matchingStudyRules,applyStudySafeguards} from "../engine/reasoning/studySafeguards";
test("40 unique rules with valid examples",()=>{assert.equal(STUDY_RULES.length,40);assert.equal(new Set(STUDY_RULES.map(r=>r.id)).size,40);for(const rule of STUDY_RULES)assert.ok(matchingStudyRules(rule.example).some(r=>r.id===rule.id),rule.id);});
test("plain lookup does not trigger safeguards",()=>assert.deepEqual(matchingStudyRules("Show John 3:16"),[]));
test("limitations and clarification are not rewritten",()=>{for(const responseType of ["limitation","clarification","greeting"]){const plan={responseType,interpretiveQualifications:[]};applyStudySafeguards(plan,"Does the converse contradict a textual variant?");assert.deepEqual(plan.interpretiveQualifications,[]);}});
test("maximum two qualifications and idempotent",()=>{const plan={responseType:"answer",interpretiveQualifications:[] as string[]};const q="Does the converse contradict a textual variant?";applyStudySafeguards(plan,q);assert.equal(plan.interpretiveQualifications.length,2);applyStudySafeguards(plan,q);assert.equal(plan.interpretiveQualifications.length,2);});
