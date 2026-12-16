// Narrow follow-up grammar; multiple people or passages require clarification.
const trim=s=>String(s??"").trim().replace(/[?.!]+$/,"");
const clarify=(question,clarification)=>({question,clarification});
export function resolveFollowUp(input,state,resolveEntity,isPerson){
 const q=trim(input),entities=state.activeDomain==="bible"&&!state.pendingClarification?[...new Set(state.activeEntityIds||[])]:[];
 const person=entities.length===1&&isPerson(entities[0])?entities[0]:null;
 const relation=q.match(/^(?:(?:and|what about) )?(?:who (?:was|were|is|are) )?(?:his|her|their) (father|mother|parents|children|siblings|spouse|wife|husband)$/i);
 if(relation)return person?{question:"Who "+(/^(parents|children|siblings)$/i.test(relation[1])?"were":"was")+" the "+relation[1].toLowerCase()+" of "+person}:clarify(input,"Which person do you mean?");
 const place=q.match(/^(?:and )?where (?:was|is) (?:he|she|they) (born|raised|called)$/i);
 if(place)return person?{question:"Where was "+person+" "+place[1].toLowerCase()}:clarify(input,"Which person do you mean?");
 const marriage=q.match(/^(?:and )?who did (?:he|she|they) marry$/i);
 if(marriage)return person?{question:"Who was the spouse of "+person}:clarify(input,"Which person do you mean?");
 const next=q.match(/^(?:(?:show(?: me)?|explain|what about|and) )?(?:the )?(next verse|previous verse|verse \d+)$/i);
 if(next){
   const refs=state.activeDomain==="bible"&&!state.pendingClarification?[...new Set(state.activeReferences||[])]:[];
   const parsed=refs.map(r=>r.match(/^(.+) (\d+):(\d+)$/));
   if(!parsed.length||parsed.some(r=>!r))return clarify(input,"Which book and chapter should I use?");
   const first=parsed[0],term=next[1].toLowerCase(),number=term.startsWith("verse ");
   if((number&&parsed.some(r=>r[1]!==first[1]||r[2]!==first[2]))||(!number&&refs.length!==1))return clarify(input,"Which of the previous passages should I continue from?");
   const verse=number?Number(term.slice(6)):Number(first[3])+(term==="next verse"?1:-1);
   if(!Number.isSafeInteger(verse)||verse<1)return clarify(input,"Specify the previous chapter and verse explicitly.");
   return {question:(/^explain\b/i.test(q)?"Explain ":"")+first[1]+" "+first[2]+":"+verse};
 }
 const other=q.match(/^(?:and|what about) (.+)$/i);
 if(other&&person){
   const replacement=resolveEntity(other[1]);
   if(replacement&&isPerson(replacement)){
     const prior=trim(state.lastResolvedQuestion);
     if(/^who (?:was|is) (.+)$/i.test(prior)&&resolveEntity(prior.replace(/^who (?:was|is) /i,""))===person)return {question:"Who was "+replacement+"?"};
     const m=prior.match(/^where (?:was|is) (.+?) (born|raised|called)$/i);
     if(m&&resolveEntity(m[1])===person)return {question:"Where was "+replacement+" "+m[2]+"?"};
     const r=prior.match(/^who (?:was|were|is|are) (?:the )?(father|mother|parents|children|siblings|spouse) of (.+)$/i);
     if(r&&resolveEntity(r[2])===person)return {question:"Who "+(/^(parents|children|siblings)$/i.test(r[1])?"were":"was")+" the "+r[1]+" of "+replacement+"?"};
   }
 }
 return null;
}
