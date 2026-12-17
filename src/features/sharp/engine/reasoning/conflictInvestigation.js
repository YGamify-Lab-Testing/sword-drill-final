// Contradiction requires a common proposition, subject, time and sense. Labels are explicit inputs.
export function investigateConflict(a,b){
 const valid=x=>x&&["subject","predicate","time","sense","source"].every(k=>typeof x[k]==="string"&&x[k].trim().length>0&&x[k].length<=300)&&typeof x.affirmed==="boolean";
 if(!valid(a)||!valid(b))return {status:"insufficient scope",differences:[],qualification:"Specify both claims, their sources and scope before comparing."};
 const norm=x=>x.trim().toLowerCase().replace(/\s+/g," ");
 const keys=["subject","predicate","time","sense"];const differences=keys.filter(k=>norm(a[k])!==norm(b[k]));
 if(differences.length)return {status:"scope differs",differences,qualification:"The claims as labelled do not establish a direct contradiction. Different scope does not itself establish reconciliation."};
 return {status:a.affirmed===b.affirmed?"same polarity":"logical contradiction if labels hold",differences,qualification:"This compares supplied proposition labels, not independently verified source meanings. No textual harmonization or historical verdict inferred."};
}
export const CONFLICT_STUDIES=[
 {id:"resurrection",title:"Resurrection positions in Acts 23",refs:["Acts 23:6-8"],a:{subject:"Sadducees",predicate:"affirm resurrection",time:"Acts 23 setting",sense:"reported group position",source:"Acts 23:8",affirmed:false},b:{subject:"Pharisees",predicate:"affirm resurrection",time:"Acts 23 setting",sense:"reported group position",source:"Acts 23:8",affirmed:true},note:"The narrative attributes differing views to different groups; this is not the narrator asserting both propositions about one group."},
 {id:"nathan",title:"Nathan identity comparison",refs:["2 Samuel 5:14","2 Samuel 7:2","2 Samuel 12:1"],a:{subject:"Nathan son of David",predicate:"identified as son of David",time:"Davidic narrative",sense:"family identity",source:"2 Samuel 5:14",affirmed:true},b:{subject:"Nathan the prophet",predicate:"identified as prophet",time:"Davidic narrative",sense:"prophetic office",source:"2 Samuel 7:2",affirmed:true},note:"These descriptions neither establish identical persons nor exclude identity. More evidence is needed."},
 {id:"suffering",title:"Universal punishment hypothesis",refs:["Job 1:8-12","John 9:1-3"],a:{subject:"man born blind in John 9",predicate:"blindness attributed to own or parents' sin",time:"John 9 narrative",sense:"cause in narrative",source:"Universal punishment hypothesis applied to John 9",affirmed:true},b:{subject:"man born blind in John 9",predicate:"blindness attributed to own or parents' sin",time:"John 9 narrative",sense:"cause in narrative",source:"John 9:1-3",affirmed:false},note:"A specified causal hypothesis conflicts with the narrative's stated answer under these labels; do not generalize this to every form of suffering."}
];
export function runConflictAudit(){
 const cases=[];const check=(name,f)=>{try{cases.push({name,pass:!!f()})}catch{cases.push({name,pass:false})}};
 const a={subject:"A",predicate:"P",time:"T",sense:"S",source:"X",affirmed:true};
 const b={...a,source:"Y",affirmed:false};
 check("same scope opposing polarity",()=>investigateConflict(a,b).status==="logical contradiction if labels hold");
 check("same polarity",()=>investigateConflict(a,{...b,affirmed:true}).status==="same polarity");
 for(const k of ["subject","predicate","time","sense"]){check("different "+k,()=>investigateConflict(a,{...b,[k]:"different"}).differences.includes(k));check("missing "+k,()=>investigateConflict(a,{...b,[k]:""}).status==="insufficient scope");}
 check("case normalization",()=>investigateConflict(a,{...b,subject:" a "}).status==="logical contradiction if labels hold");
 check("missing source",()=>investigateConflict(a,{...b,source:""}).status==="insufficient scope");
 check("not boolean",()=>investigateConflict(a,{...b,affirmed:"false"}).status==="insufficient scope");
 check("null",()=>investigateConflict(a,null).status==="insufficient scope");
 check("multiple scope differences",()=>investigateConflict(a,{...b,subject:"B",time:"later"}).differences.length===2);
 check("no forced harmonization",()=>investigateConflict(a,{...b,sense:"other"}).qualification.includes("does not itself establish reconciliation"));
 for(const s of CONFLICT_STUDIES){check(s.id+" sources",()=>s.refs.length>0&&s.note.length>40);check(s.id+" scope",()=>investigateConflict(s.a,s.b).status===(s.id==="suffering"?"logical contradiction if labels hold":"scope differs"));}
 return {total:cases.length,passed:cases.filter(c=>c.pass).length,cases};
}
