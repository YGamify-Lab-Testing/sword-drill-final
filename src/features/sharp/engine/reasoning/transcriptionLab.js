// Bounded token alignment for user-provided transcriptions, never a manuscript identification service.
export function compareTranscriptions(left,right){
 if(typeof left!=="string"||typeof right!=="string"||!left.trim()||!right.trim()||left.length>2000||right.length>2000)throw Error("Supply two nonempty excerpts, each at most 2000 characters.");
 const tokens=s=>s.normalize("NFC").match(/[\p{L}\p{M}\p{N}]+|[^\s\p{L}\p{M}\p{N}]/gu)||[];
 const a=tokens(left),b=tokens(right);
 if(a.length>150||b.length>150)throw Error("Each excerpt may contain at most 150 tokens.");
 const n=a.length,m=b.length,d=Array.from({length:n+1},()=>Array(m+1).fill(0));
 for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)d[i][j]=a[i]===b[j]?1+d[i+1][j+1]:Math.max(d[i+1][j],d[i][j+1]);
 let i=0,j=0;const operations=[];
 while(i<n||j<m){if(i<n&&j<m&&a[i]===b[j]){operations.push({kind:"same",token:a[i++]});j++;}else if(i<n&&(j===m||d[i+1][j]>=d[i][j+1]))operations.push({kind:"left-only",token:a[i++]});else operations.push({kind:"right-only",token:b[j++]});}
 return {operations,common:d[0][0],leftOnly:n-d[0][0],rightOnly:m-d[0][0],qualification:"Exact token comparison after Unicode NFC normalization; whitespace is ignored, spelling and accents are retained. Differences do not identify scribal direction, authorship or originality."};
}
export function transcriptionAnswer(input){
 const q=String(input??"").trim().match(/^compare transcriptions:\s*([\s\S]+?)\s*\|\|\s*([\s\S]+)$/i);
 if(!q)return null;
 try{const r=compareTranscriptions(q[1],q[2]);return {title:"User-supplied transcription comparison",lines:[r.common+" shared tokens; "+r.leftOnly+" left-only; "+r.rightOnly+" right-only.",r.operations.map(x=>(x.kind==="same"?"= ":x.kind==="left-only"?"L: ":"R: ")+x.token).join("\n"),r.qualification,"Neither text was authenticated as an ancient manuscript."]};}catch(e){return {title:"Comparison unavailable",lines:[e.message]};}
}
