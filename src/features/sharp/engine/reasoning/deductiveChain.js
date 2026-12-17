// Bounded forward chaining over explicitly supplied propositions, not automatic biblical entailment.
export function deduceChain(premises,rules,goal){
 if(!Array.isArray(premises)||!Array.isArray(rules)||premises.length>40||rules.length>60)throw Error("Maximum 40 premises and 60 rules.");
 const valid=x=>typeof x==="string"&&/^!?[A-Z][A-Z0-9_]{0,39}$/.test(x);
 if(!valid(goal)||premises.some(p=>!valid(p)))throw Error("Use explicit proposition identifiers.");
 const opposite=x=>x.startsWith("!")?x.slice(1):"!"+x;
 const known=new Map();const steps=[];let conflict=null;
 const insert=(atom,step)=>{if(known.has(atom))return false;known.set(atom,step);steps.push(step);if(known.has(opposite(atom)))conflict=[atom,opposite(atom)];return true;};
 const ids=new Set();for(const r of rules){if(!r||typeof r.id!=="string"||ids.has(r.id)||!Array.isArray(r.if)||!r.if.length||r.if.length>8||r.if.some(x=>!valid(x))||!valid(r.then))throw Error("Invalid or duplicate rule.");ids.add(r.id);}
 for(const p of premises)insert(p,{atom:p,kind:"premise",parents:[]});
 let passes=0,changed=true;while(changed&&!conflict&&passes<=rules.length){changed=false;passes++;for(const r of rules){if(r.if.every(p=>known.has(p))){changed=insert(r.then,{atom:r.then,kind:"deduction",rule:r.id,parents:[...new Set(r.if)]})||changed;if(conflict)break;}}}
 const proof=[];const visited=new Set();function trace(p){if(visited.has(p)||!known.has(p))return;visited.add(p);const s=known.get(p);s.parents.forEach(trace);proof.push(s);}
 if(!conflict)trace(goal);
 return {status:conflict?"inconsistent premises":known.has(goal)?"entailed":known.has(opposite(goal))?"opposite entailed":"not established",goal,proof,steps,conflict,qualification:"Validity is conditional on supplied premises and rules; missing information is not falsehood. No conclusion follows from inconsistent inputs."};
}
export function runDeductionAudit(){
 const cases=[];const check=(name,fn)=>{try{cases.push({name,pass:!!fn()});}catch{cases.push({name,pass:false});}};
 const rule=(id,ifAtoms,then)=>({id,if:ifAtoms,then});
 for(let n=1;n<=20;n++){const rules=Array.from({length:n},(_,i)=>rule("r"+i,["P"+i],"P"+(i+1))).reverse();check("chain "+n,()=>{const r=deduceChain(["P0"],rules,"P"+n);return r.status==="entailed"&&r.proof.length===n+1;});}
 check("conjunction",()=>deduceChain(["A","B"],[rule("r",["A","B"],"C")],"C").status==="entailed");
 check("missing conjunct",()=>deduceChain(["A"],[rule("r",["A","B"],"C")],"C").status==="not established");
 check("no affirming consequent",()=>deduceChain(["B"],[rule("r",["A"],"B")],"A").status==="not established");
 check("no denying antecedent",()=>deduceChain(["!A"],[rule("r",["A"],"B")],"!B").status==="not established");
 check("explicit negation",()=>deduceChain(["!A"],[],"A").status==="opposite entailed");
 check("initial conflict",()=>deduceChain(["A","!A"],[],"B").status==="inconsistent premises");
 check("derived conflict",()=>deduceChain(["A","!B"],[rule("r",["A"],"B")],"C").status==="inconsistent premises");
 check("cycle no invented seed",()=>deduceChain([],[rule("r",["A"],"B"),rule("s",["B"],"A")],"A").status==="not established");
 check("cycle terminates",()=>deduceChain(["A"],[rule("r",["A"],"B"),rule("s",["B"],"A")],"B").proof.length===2);
 check("dedup premises",()=>deduceChain(["A","A"],[],"A").steps.length===1);
 check("irrelevant premises excluded",()=>deduceChain(["A","B"],[rule("r",["A"],"C")],"C").proof.length===2);
 check("conflict blocks proof",()=>deduceChain(["A","!A"],[],"A").proof.length===0);
 check("invalid rule rejected",()=>{try{deduceChain(["A"],[rule("r",[],"B")],"B");return false;}catch{return true;}});
 check("duplicate rule rejected",()=>{try{deduceChain(["A"],[rule("r",["A"],"B"),rule("r",["B"],"C")],"C");return false;}catch{return true;}});
 return {total:cases.length,passed:cases.filter(c=>c.pass).length,cases};
}
