// Passage study is independent of single-verse quiz rewards.
export const passageKey = p => JSON.stringify([p.book,Number(p.chapter),Number(p.start),Number(p.end),p.translation]);
export function makeStudyPassage({book,chapter,translation,verses,start,end,name,now=Date.now()}) {
  if(!book||!translation||translation==='KJV_STRONGS'||!Number.isInteger(Number(chapter))||Number(chapter)<1)return null;
  start=Number(start);end=Number(end);
  if(!Number.isInteger(start)||!Number.isInteger(end)||start<1||end<start)return null;
  const rows=(verses||[]).filter(v=>Number(v.verse)>=start&&Number(v.verse)<=end).map(v=>({verse:Number(v.verse),text:String(v.text||'').trim()})).sort((a,b)=>a.verse-b.verse);
  if(rows.length!==end-start+1||rows.some((v,i)=>v.verse!==start+i||!v.text||/^(Chapter .* not found|.* not found in .*Status:|No Strong.s data)/i.test(v.text)))return null;
  const reference=book+' '+chapter+':'+start+(end===start?'':'–'+end);
  return {book,chapter:Number(chapter),translation,start,end,reference,name:String(name||reference).trim().slice(0,80)||reference,verses:rows,createdAt:now};
}
export const STUDY_STAGES=['Read & rehearse','Fill missing words','Rebuild verse order','Recall the passage'];
export const studyChunks = passage => {
  const chunks=[];
  for(let i=0;i<passage.verses.length;i+=4)chunks.push(passage.verses.slice(i,i+4));
  return chunks;
};
export const normalizeRecall = value => String(value||'').normalize('NFKC').toLowerCase().replace(/[’‘]/g,"'").replace(/[^\p{L}\p{N}\p{M}]+/gu,' ').trim();
export const recallMatches = (a,b) => normalizeRecall(a)===normalizeRecall(b);
export function makeBlanks(text,stage=1) {
  const words=String(text).trim().split(/\s+/);
  const indexes=words.map((w,i)=>normalizeRecall(w)?i:-1).filter(i=>i>=0);
  const count=Math.max(1,Math.ceil(indexes.length*(stage===1?0.25:0.5)));
  const hidden=new Set(indexes.filter((_,i)=>i%Math.max(1,Math.floor(indexes.length/count))===0).slice(0,count));
  return words.map((word,i)=>({word,hidden:hidden.has(i)}));
}
export function updatePassageProgress(progress={},op) {
  const prev=progress[op.id]||{stages:{},attempts:0,correct:0};
  if(prev.lastAttemptId===op.attemptId)return progress;
  const stages={...prev.stages};
  if(op.correct){
    const old=stages[op.chunk]||0;
    stages[op.chunk]=Math.max(old,Math.min(4,op.stage+1));
  }
  return {...progress,[op.id]:{...prev,stages,attempts:prev.attempts+1,correct:prev.correct+Number(op.correct),lastAttemptId:op.attemptId,lastReviewAt:Math.max(prev.lastReviewAt||0,op.at)}};
}
export function passageStats(passage,progress={}) {
  const chunks=studyChunks(passage), stages=progress[passageKey(passage)]?.stages||{};
  const done=chunks.reduce((sum,_,i)=>sum+Math.min(4,stages[i]||0),0);
  return {chunks:chunks.length,done,total:chunks.length*4,percent:chunks.length?Math.round(100*done/(chunks.length*4)):0,mastered:chunks.filter((_,i)=>(stages[i]||0)>=4).length};
}
