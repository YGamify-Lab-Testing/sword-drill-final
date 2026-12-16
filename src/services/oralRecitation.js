// Word-level edit alignment. No generative AI or audio storage.
export function recitationWords(value) {
  return String(value||'').normalize('NFKC').replace(/[’‘]/g,"'").match(/[\p{L}\p{N}\p{M}]+(?:'[\p{L}\p{N}\p{M}]+)*/gu)||[];
}
const norm=word=>word.toLowerCase().replace(/'/g,'');
export function gradeRecitation(expected,spoken) {
  const a=recitationWords(expected),b=recitationWords(spoken);
  const n=a.length,m=b.length;
  if(!n||n>2500||m>3000)return null;
  const width=m+1,dp=new Uint16Array((n+1)*width);
  for(let i=0;i<=n;i++)dp[i*width]=i;
  for(let j=0;j<=m;j++)dp[j]=j;
  const an=a.map(norm),bn=b.map(norm);
  for(let i=1;i<=n;i++)for(let j=1;j<=m;j++)dp[i*width+j]=Math.min(dp[(i-1)*width+j]+1,dp[i*width+j-1]+1,dp[(i-1)*width+j-1]+Number(an[i-1]!==bn[j-1]));
  let i=n,j=m;const alignment=[];
  while(i||j){
    const cur=dp[i*width+j];
    if(i&&j&&an[i-1]===bn[j-1]&&cur===dp[(i-1)*width+j-1]){alignment.push({kind:'correct',expected:a[--i],spoken:b[--j]});}
    else if(i&&j&&cur===dp[(i-1)*width+j-1]+1){alignment.push({kind:'substituted',expected:a[--i],spoken:b[--j]});}
    else if(i&&cur===dp[(i-1)*width+j]+1){alignment.push({kind:'omitted',expected:a[--i]});}
    else{alignment.push({kind:'extra',spoken:b[--j]});}
  }
  alignment.reverse();
  const counts={correct:0,substituted:0,omitted:0,extra:0};
  alignment.forEach(row=>counts[row.kind]++);
  // Identify possible misplaced words without claiming a unique edit interpretation.
  const missing=new Map();
  alignment.forEach(row=>{if(row.kind!=='correct'&&row.expected)missing.set(norm(row.expected),(missing.get(norm(row.expected))||0)+1);});
  let possibleMisplaced=0;
  alignment.forEach(row=>{if(row.kind!=='correct'&&row.spoken&&missing.get(norm(row.spoken))>0){row.possibleMisplaced=true;missing.set(norm(row.spoken),missing.get(norm(row.spoken))-1);possibleMisplaced++;}});
  return {alignment,...counts,possibleMisplaced,expectedWords:n,spokenWords:m,accuracy:Math.max(0,Math.round(100*(1-dp[n*width+m]/n)))};
}
export function updateRecitationProgress(progress={},op) {
  if(!op.id||!['guided','assisted','master'].includes(op.mode)||!Number.isFinite(op.accuracy)||op.accuracy<0||op.accuracy>100)return progress;
  const prior=progress[op.id]||{};
  const mode=prior[op.mode]||{};
  if(mode.lastAttemptId===op.attemptId)return progress;
  const latest=op.at>=(mode.lastAt||0);
  return {...progress,[op.id]:{...prior,[op.mode]:{attempts:(mode.attempts||0)+1,best:Math.max(mode.best||0,op.accuracy),last:latest?op.accuracy:mode.last,lastAt:latest?op.at:mode.lastAt,lastAttemptId:op.attemptId}}};
}
