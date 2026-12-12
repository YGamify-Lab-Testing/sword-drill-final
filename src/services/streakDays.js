export function dayKey(value=new Date()){
 const d=value instanceof Date?value:typeof value?.toDate==="function"?value.toDate():typeof value?.seconds==="number"?new Date(value.seconds*1000):new Date(value);
 if(!Number.isFinite(d.getTime()))return null;
 return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
}

export function normalizeStreakData(raw={}){
 const out={};
 for(const [key,value] of Object.entries(raw||{})){
  const date=/^\d{4}-\d{2}-\d{2}$/.test(key)?key:dayKey(key);
  if(!date)continue;
  const entry=typeof value==="boolean"?{marked:value}:{...(value||{})};
  const prior=out[date]||{};
  const quizzes=[...(prior.quizzes||[]),...(Array.isArray(entry.quizzes)?entry.quizzes:[])];
  const unique=Array.from(new Map(quizzes.filter(Boolean).map(q=>[JSON.stringify([q.timestamp,q.type,q.verseReference,q.correct,q.points]),q])).values());
  out[date]={...prior,...entry,marked:prior.marked===true||entry.marked===true||unique.some(q=>q.correct===true),quizCount:Math.max(prior.quizCount||0,entry.quizCount||0,unique.length),quizzes:unique};
 }
 return out;
}

export function mergeStreakData(...sources){
 const merged={};
 for(const source of sources){
  for(const [date,entry] of Object.entries(normalizeStreakData(source))){
   const prior=merged[date]||{};
   const quizzes=[...(prior.quizzes||[]),...(entry.quizzes||[])];
   const unique=Array.from(new Map(quizzes.map(q=>[JSON.stringify([q.timestamp,q.type,q.verseReference,q.correct,q.points]),q])).values());
   merged[date]={...prior,...entry,marked:prior.marked===true||entry.marked===true,quizCount:Math.max(prior.quizCount||0,entry.quizCount||0,unique.length),quizzes:unique};
  }
 }
 return merged;
}

export function streakFromHistory(history=[]){
 const out={};
 for(const q of history||[]){
  if(q?.correct!==true)continue;
  const date=/^\d{4}-\d{2}-\d{2}$/.test(q.dateKey||"")?q.dateKey:dayKey(q.timestamp||q.ts||q.date||q.serverTimestamp||"invalid");
  if(date)out[date]={marked:true};
 }
 return out;
}

export function countStreak(raw,now=new Date()){
 const data=normalizeStreakData(raw);
 const cursor=new Date(now);cursor.setHours(12,0,0,0);
 if(!data[dayKey(cursor)]?.marked)cursor.setDate(cursor.getDate()-1);
 let count=0;
 while(data[dayKey(cursor)]?.marked){count++;cursor.setDate(cursor.getDate()-1);}
 return count;
}

export function longestStreak(raw){
 const keys=Object.entries(normalizeStreakData(raw)).filter(([,v])=>v.marked).map(([k])=>k).sort();
 let longest=0,count=0,last=null;
 for(const k of keys){
  const d=new Date(k+"T00:00:00Z").getTime();
  count=last!==null&&d-last===86400000?count+1:1;longest=Math.max(longest,count);last=d;
 }
 return longest;
}
