import {personAlias} from "./vocabulary";
import {rewriteNaturalQuestion} from "./naturalLanguage";
import {kinshipProof} from "./kinship";
import {FACTS,CONTEXTS} from "../../data/reasoningFacts";
const unique=arr=>[...new Set(arr)];
const norm=s=>String(s||"").toLowerCase().replace(/[’‘]/g,"'").replace(/[^\p{L}\p{N}' ]/gu," ").replace(/\s+/g," ").trim();
const aliases={"abram":"Abraham","jacob (israel)":"Jacob","saul of tarsus":"Paul","simon peter":"Peter","cephas":"Peter","jesus christ":"Jesus","christ":"Jesus","john baptist":"John the Baptist","the flood":"flood","noah's flood":"flood","the exodus":"Exodus from Egypt","exodus":"Exodus from Egypt","giving of the law":"giving of the law at Sinai","sinai":"giving of the law at Sinai","jesus' baptism":"baptism of Jesus","jesus' resurrection":"resurrection of Jesus","jesus' crucifixion":"crucifixion of Jesus","jesus' ascension":"ascension of Jesus","the resurrection":"resurrection of Jesus","the crucifixion":"crucifixion of Jesus","the ascension":"ascension of Jesus"};
const names=unique(FACTS.flatMap(f=>[f.subject,f.object]));
const namesByKey=new Map(names.map(n=>[norm(n),n]));
export function mentionedPeople(question){const q=" "+norm(question)+" ";const people=new Set(FACTS.filter(f=>["parent","sibling","spouse","lineage","role","bornAt","raisedAt","calledAt","succeeded"].includes(f.relation)).flatMap(f=>["parent","sibling","spouse","lineage","succeeded"].includes(f.relation)?[f.subject,f.object]:[f.subject]));return [...people].filter(n=>q.includes(" "+norm(n)+" " )||q.includes(" "+norm(n)+"\'s ")).filter(n=>![...people].some(other=>other!==n&&norm(other).includes(norm(n))&&q.includes(" "+norm(other)+" ")));}
export function resolveEntity(value){const s=norm(value).replace(/^(the |biblical )/,"");const candidate=personAlias(s)||Object.prototype.hasOwnProperty.call(aliases,s)&&aliases[s]||Object.prototype.hasOwnProperty.call(aliases,"the "+s)&&aliases["the "+s];return candidate&&namesByKey.get(norm(candidate))||namesByKey.get(s)||null;}
const forwardIndex=new Map(),reverseIndex=new Map();
for(const f of FACTS){for(const [index,entity] of [[forwardIndex,f.subject],[reverseIndex,f.object]]){const key=JSON.stringify([f.relation,entity]);if(!index.has(key))index.set(key,[]);index.get(key).push(f);}}
const by=(relation,subject)=>forwardIndex.get(JSON.stringify([relation,subject]))||[];
const inverse=(relation,object)=>reverseIndex.get(JSON.stringify([relation,object]))||[];
const dedupFacts=fs=>[...new Map(fs.map(f=>[JSON.stringify(f),f])).values()];
export function pathBetween(start,end,relation,scope,maxDepth=48){
 if(!start||!end||start===end)return [];
 const visited=new Set([start]),queue=[{node:start,path:[]}];
 while(queue.length){
   const {node,path}=queue.shift();if(path.length>=maxDepth)continue;
   for(const f of by(relation,node)){
     if(scope&&f.scope!==scope)continue;
     const next=[...path,f];if(f.object===end)return next;
     if(!visited.has(f.object)){visited.add(f.object);queue.push({node:f.object,path:next});}
   }
 }
 return [];
}
const result=(text,facts,rule,kind="deductive",extra={})=>({text,facts:dedupFacts(facts),rule,kind,...extra});
const unknown=(subject)=>({text:"The installed fact graph does not establish "+subject+". Missing data is not evidence that the claim is false.",facts:[],rule:"open-world",kind:"insufficient"});
const list=(xs)=>unique(xs).join(", ");
function namedRelation(a,b,rel,label,symmetric=false){
 const found=by(rel,a).filter(f=>f.object===b);
 if(symmetric)found.push(...by(rel,b).filter(f=>f.object===a));
 return found.length?result("Yes. "+a+" "+label+" "+b+".",found,"direct-"+rel,"explicit"):unknown("that "+a+" "+label+" "+b);
}
function family(a,b){
 const parent=by("parent",a).filter(f=>f.object===b),child=by("parent",b).filter(f=>f.object===a);
 if(parent.length)return result(a+" is recorded as a parent of "+b+".",parent,"parent","explicit");
 if(child.length)return result(a+" is recorded as a child of "+b+".",child,"inverse-parent");
 const spouses=[...by("spouse",a).filter(f=>f.object===b),...by("spouse",b).filter(f=>f.object===a)];
 if(spouses.length)return result(a+" and "+b+" are recorded as spouses.",spouses,"symmetric-spouse","explicit");
 const siblings=[...by("sibling",a).filter(f=>f.object===b),...by("sibling",b).filter(f=>f.object===a)];
 if(siblings.length)return result(a+" and "+b+" are recorded as siblings.",siblings,"symmetric-sibling","explicit");
 const common=inverse("parent",a).filter(f=>by("parent",f.subject).some(g=>g.object===b));
 if(common.length){const evidence=common.flatMap(f=>[f,...by("parent",f.subject).filter(g=>g.object===b)]);return result(a+" and "+b+" share a recorded parent ("+list(common.map(f=>f.subject))+"). This establishes a sibling relationship, but does not establish that they share both parents.",evidence,"shared-parent");}
 for(const [ancestor,descendant] of [[a,b],[b,a]]){
   const p=pathBetween(ancestor,descendant,"parent");
   if(p.length)return result(descendant+" is recorded in the family line of "+ancestor+". The connected parent links are "+[ancestor,...p.map(f=>f.object)].join(" → ")+".",p,"ancestor-transitivity");
   const l=pathBetween(ancestor,descendant,"lineage","Matthew's genealogy");
   if(l.length)return result(descendant+" belongs to the lineage of "+ancestor+" according to Matthew's genealogy. This establishes the recorded genealogy, not biological paternity at each link.",l,"genealogy-transitivity");
 }
 return unknown("the relationship between "+a+" and "+b);
}
function grandparent(a,b){
 const paths=by("parent",a).flatMap(f=>by("parent",f.object).filter(g=>g.object===b).map(g=>[f,g]));
 return paths.length?result("Yes. "+a+" is recorded as a grandparent of "+b+" through "+list(paths.map(p=>p[0].object))+".",paths.flat(),"two-generation-parent"):unknown("whether "+a+" is a grandparent of "+b);
}
function sharedSibling(a,b){
 const direct=[...by("sibling",a).filter(f=>f.object===b),...by("sibling",b).filter(f=>f.object===a)];
 if(direct.length)return result("Yes. "+a+" and "+b+" are recorded as siblings.",direct,"symmetric-sibling","explicit");
 const common=inverse("parent",a).filter(f=>by("parent",f.subject).some(g=>g.object===b));
 return common.length?result("Yes. "+a+" and "+b+" share a recorded parent: "+list(common.map(f=>f.subject))+". This does not establish that both parents are shared.",common.flatMap(f=>[f,...by("parent",f.subject).filter(g=>g.object===b)]),"shared-parent"):unknown("whether "+a+" and "+b+" were siblings");
}
function ancestorList(entity){
 const visited=new Set([entity]),queue=[entity],facts=[],ancestors=[];
 while(queue.length&&visited.size<48){
   for(const f of inverse("parent",queue.shift())){
     if(!visited.has(f.subject)){visited.add(f.subject);queue.push(f.subject);ancestors.push(f.subject);facts.push(f);}
   }
 }
 return ancestors.length?result("The installed parent records trace "+entity+"'s ancestors through "+list(ancestors)+". This is a partial graph, not an exhaustive family history.",facts,"ancestor-traversal"):unknown("the ancestors of "+entity);
}
function ancestry(descendant,ancestor){
 const p=pathBetween(ancestor,descendant,"parent");
 if(p.length)return result("Yes. "+descendant+" is recorded as a descendant of "+ancestor+". The family line runs "+[ancestor,...p.map(f=>f.object)].join(" → ")+".",p,"ancestor-transitivity");
 const l=pathBetween(ancestor,descendant,"lineage","Matthew's genealogy");
 if(l.length)return result("Yes. According to Matthew's genealogy, "+descendant+" belongs to the lineage of "+ancestor+". This is a genealogical claim within Matthew's account, not proof of biological paternity for every link.",l,"genealogy-transitivity",l.length===1?"explicit":"deductive");
 return unknown("whether "+descendant+" descended from "+ancestor);
}
function chronological(a,b){
 const forward=pathBetween(a,b,"before","narrative order"),reverse=pathBetween(b,a,"before","narrative order");
 if(forward.length&&reverse.length)return {text:"The installed order records conflict. No order can be established until the sources are reconciled.",facts:dedupFacts([...forward,...reverse]),rule:"contradiction-check",kind:"disputed"};
 if(forward.length||reverse.length){const p=forward.length?forward:reverse,start=p[0].subject,end=p[p.length-1].object;return result((forward.length?"Yes. ":"No. ")+start+" precedes "+end+" in the biblical narrative. The sequence is "+[start,...p.map(f=>f.object)].join(" → ")+". This does not assign calendar dates.",p,"chronology-transitivity",p.length===1?"explicit":"deductive");}
 return unknown("the narrative order of "+a+" and "+b);
}
function directList(entity,relation,invert,label){
 const facts=invert?inverse(relation,entity):by(relation,entity);
 return facts.length?result(label(entity,list(facts.map(f=>invert?f.subject:f.object))),facts,"lookup-"+relation,"explicit"):unknown("the requested "+relation+" information for "+entity);
}
function siblings(entity){
 const direct=[...by("sibling",entity),...inverse("sibling",entity)],parents=inverse("parent",entity),names=[],facts=[...direct];
 for(const f of direct)names.push(f.subject===entity?f.object:f.subject);
 for(const p of parents)for(const sibling of by("parent",p.subject))if(sibling.object!==entity){names.push(sibling.object);facts.push(p,sibling);}
 return names.length?result("The installed records identify these siblings of "+entity+": "+list(names)+". Some are established by a shared parent; this does not establish that all share both parents, or that the list is exhaustive.",facts,"shared-parent","deductive"):unknown("the siblings of "+entity);
}
export function analyzeQuestion(question){
 const q=norm(rewriteNaturalQuestion(question,resolveEntity)||question).replace(/\bin the bible$/,"").trim();
 // Patterns are deliberately narrow and anchored. Unknown names do not trigger a guessed answer.
 const match=(pattern,fn)=>{const m=q.match(pattern);return m?fn(...m.slice(1)):null;};
 const one=(s,fn)=>{const e=resolveEntity(s);return e?fn(e):null;};
 const two=(a,b,fn)=>{const x=resolveEntity(a),y=resolveEntity(b);return x&&y&&x!==y?fn(x,y):null;};
 const kin=(x,y,rel)=>{const proof=kinshipProof(FACTS,x,y,rel);return proof.length?result("Yes. The recorded parent links support "+rel+" between "+x+" and "+y+". Shared ancestry may be through a half-sibling relationship.",proof,"kinship-"+rel):unknown("the requested "+rel+" relationship between "+x+" and "+y);};
 return match(/^(?:was|is) (.+?) (?:a |the )?(parent sibling|sibling child) of (.+)$/,(a,r,b)=>two(a,b,(x,y)=>kin(x,y,r.replace(" ","-"))))
 ||match(/^(?:were|are) (.+?) and (.+?) first cousins$/,(a,b)=>two(a,b,(x,y)=>kin(x,y,"first-cousin")))
 ||match(/^(?:how (?:were|are|was|is) (.+?) (?:and|related to) (.+?)(?: related)?|what is the relationship between (.+?) and (.+))$/,(a,b,c,d)=>two(a||c,b||d,family))
 ||match(/^(?:is|was) (.+?) (?:a descendant of|descended from|in the lineage of) (.+)$/,(a,b)=>two(a,b,ancestry))
 ||match(/^(?:is|was) (.+?) (?:an ancestor of|forefather of) (.+)$/,(a,b)=>two(a,b,(x,y)=>ancestry(y,x)))
 ||match(/^(?:is|was) (.+?) (?:the |a )?parent of (.+)$/,(a,b)=>two(a,b,(x,y)=>namedRelation(x,y,"parent","is a recorded parent of")))
 ||match(/^(?:is|was) (.+?) (?:the |a )?child of (.+)$/,(a,b)=>two(a,b,(x,y)=>{const p=by("parent",y).filter(f=>f.object===x);return p.length?result("Yes. "+x+" is recorded as a child of "+y+".",p,"inverse-parent"):unknown("whether "+x+" was a child of "+y);}))
 ||match(/^(?:is|was) (.+?) (?:the |a )?grandparent of (.+)$/,(a,b)=>two(a,b,grandparent))
 ||match(/^(?:is|was) (.+?) (?:the |a )?grandchild of (.+)$/,(a,b)=>two(a,b,(x,y)=>grandparent(y,x)))
 ||match(/^(?:were|are) (.+?) and (.+?) siblings$/,(a,b)=>two(a,b,sharedSibling))
 ||match(/^(?:is|was) (.+?) (?:the |a )?sibling of (.+)$/,(a,b)=>two(a,b,sharedSibling))
 ||match(/^(?:were|are) (.+?) and (.+?) married$/,(a,b)=>two(a,b,(x,y)=>namedRelation(x,y,"spouse","is recorded as a spouse of",true)))
 ||match(/^who (?:were|are) (?:the )?ancestors of (.+)$/,(a)=>one(a,ancestorList))
 ||match(/^(?:is|was|did) (.+?) (?:occur |happen |come |happened )?before (.+)$/,(a,b)=>two(a,b,chronological))
 ||match(/^(?:is|was|did) (.+?) (?:occur |happen |come |happened )?after (.+)$/,(a,b)=>two(a,b,(x,y)=>chronological(y,x)))
 ||match(/^(?:who|what) (?:were|are|was|is) (?:the )?(parents?|children|sons|siblings|brothers|sisters|spouse|wife|husband) of (.+)$/,(r,e)=>one(e,x=>familyList(r,x)))
 ||match(/^(?:who|what) (?:were|are|was|is) (.+?)'s (parents?|children|sons|siblings|brothers|sisters|spouse|wife|husband)$/,(e,r)=>one(e,x=>familyList(r,x)))
 ||match(/^who (?:was|is) (?:the )?(father|mother) of (.+)$/,(r,e)=>one(e,x=>genderedParent(r,x)))
 ||match(/^who (?:was|is) (.+?)(?:'s|')? (father|mother)$/,(e,r)=>one(e,x=>genderedParent(r,x)))
 ||match(/^where (?:was|is) (.+?) (born|raised|called)$/,(e,r)=>one(e,x=>directList(x,{born:"bornAt",raised:"raisedAt",called:"calledAt"}[r],false,(n,v)=>n+" is recorded as "+r+" at "+v+".")))
 ||match(/^who (?:succeeded|replaced|came after) (.+)$/,(e)=>one(e,x=>directList(x,"succeeded",true,(n,v)=>v+" is recorded as succeeding "+n+".")))
 ||match(/^who (?:was|is) (.+)$/,(e)=>one(e,x=>by("role",x).length?directList(x,"role",false,(n,v)=>n+" is identified in the biblical account as "+v+"."):null))
 ||null;
}
const female=new Set(["Asenath","Zipporah","Naomi","Ahinoam of Jezreel","Maacah daughter of Talmai","Haggith","Abital","Eglah","Naamah the Ammonite","Athaliah","Mary mother of John Mark","Eve","Sarah","Hagar","Rebekah","Leah","Rachel","Bilhah","Zilpah","Tamar","Jochebed","Ruth","Bathsheba","Elizabeth","Mary","Miriam","Mary of Bethany","Martha","Michal","Hannah","Peninnah","Abigail","Deborah","Esther","Vashti","Gomer wife of Hosea","Phoebe","Tabitha","Mary Magdalene","Anna daughter of Phanuel","Adah wife of Lamech","Zillah","Keturah","Shiphrah","Puah","Rahab"]);
function genderedParent(role,entity){
 const facts=inverse("parent",entity).filter(f=>role==="mother"?female.has(f.subject):!female.has(f.subject));
 return facts.length?result(list(facts.map(f=>f.subject))+" is recorded as "+entity+"'s "+role+".",facts,"gendered-parent-lookup","explicit"):unknown(entity+"'s "+role);
}
function familyList(relation,entity){
 if(relation==="siblings")return siblings(entity);
 // A sex-specific list requires verified sex attributes; don't silently convert generic siblings/children into sons or daughters.
 if(["sons","brothers","sisters","wife","husband"].includes(relation)){
   const candidates=relation==="sons"?by("parent",entity):["wife","husband"].includes(relation)?[...by("spouse",entity),...inverse("spouse",entity)]:[...by("sibling",entity),...inverse("sibling",entity)];
   const name=f=>f.subject===entity?f.object:f.subject;
   const wantFemale=["sisters","wife"].includes(relation);
   const knownMale=new Set(FACTS.filter(f=>f.relation==="parent"&&!female.has(f.subject)).map(f=>f.subject).concat(["Aaron","Moses","Gershom","Eliezer","Nadab","Abihu","Eleazar","Ithamar","Peter","Andrew","James son of Zebedee","John son of Zebedee","Lazarus","Jonathan","John the Baptist","Jesus","Ishmael","Isaac","Jacob","Esau","Reuben","Simeon","Levi","Judah","Issachar","Zebulun","Joseph","Benjamin","Dan","Naphtali","Gad","Asher","Manasseh","Ephraim"]));
   const found=candidates.filter(f=>wantFemale?female.has(name(f)):knownMale.has(name(f)));
   return found.length?result("Recorded "+relation+" of "+entity+" include "+list(found.map(name))+". This list is limited to the installed records.",found,"typed-family-lookup","editorial"):null;
 }
 if(relation==="children")return directList(entity,"parent",false,(n,v)=>"Recorded children of "+n+" include "+v+". This may not be an exhaustive list.");
 if(relation.startsWith("parent"))return directList(entity,"parent",true,(n,v)=>"Recorded parents of "+n+" include "+v+".");
 if(relation==="spouse"){const facts=[...by("spouse",entity),...inverse("spouse",entity)];return facts.length?result(entity+"'s recorded spouse relationships include "+list(facts.map(f=>f.subject===entity?f.object:f.subject))+".",facts,"symmetric-spouse","explicit"):unknown("spouse information for "+entity);}
 return null;
}
export function decomposeQuestion(q){
 // Only independently answerable interrogatives, not arbitrary conjunctions within names or doctrinal phrases.
 const parts=String(q).trim().split(/\s+(?:and|also)\s+(?=(?:who|what|where|when|why|how|was|is|did)\b)/i);
 return parts.length>1&&parts.length<=3?parts:[String(q)];
}
export function answerReasoning(q){
 const parts=decomposeQuestion(q),answers=parts.map(analyzeQuestion);
 return answers.some(Boolean)?answers.map((a,i)=>a||({text:"I could not resolve this part of the question from the installed rules: "+parts[i],facts:[],rule:"unsupported-subquestion",kind:"insufficient"})):null;
}
export function passageContext(reference){const row=CONTEXTS.find(x=>x[0]===reference);return row?{text:row[1],references:row.slice(2)}:null;}
