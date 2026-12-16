// Bounded propositional logic. User premises are assumptions, never automatically Scripture facts.
const atom=s=>/^[A-Za-z][A-Za-z0-9_]{0,31}$/.test(s);
function parse(s){const t=s.trim().split(/\s+/);if(t.length===1&&atom(t[0].replace(/^!/,"")))return {kind:"literal",value:t[0]};if(t.length===3&&atom(t[0].replace(/^!/,""))&&atom(t[2].replace(/^!/,""))&&["->","|","&"].includes(t[1]))return {kind:t[1],a:t[0],b:t[2]};throw Error("Use A, !A, A -> B, A | B, or A & B.");}
const neg=x=>x.startsWith("!")?x.slice(1):"!"+x;
const evaluate=(p,m)=>{const v=x=>x.startsWith("!")?!m[x.slice(1)]:m[x];return p.kind==="literal"?v(p.value):p.kind==="->"?!v(p.a)||v(p.b):p.kind==="|"?v(p.a)||v(p.b):v(p.a)&&v(p.b);};
export function evaluateArgument(input,conclusion){
 const lines=String(input||"").split(/\n/).map(x=>x.trim()).filter(Boolean);if(!lines.length||lines.length>12)throw Error("Enter 1–12 premises.");
 const premises=lines.map(parse),goal=parse(String(conclusion||""));const atoms=[...new Set([...premises,goal].flatMap(p=>p.kind==="literal"?[p.value]:[p.a,p.b]).map(x=>x.replace(/^!/,"")))];if(atoms.length>10)throw Error("Maximum 10 distinct symbols.");
 let models=0,positive=0,negative=0,counterexample=null;
 for(let i=0;i<2**atoms.length;i++){const m=Object.fromEntries(atoms.map((a,j)=>[a,Boolean(i&(1<<j))]));if(!premises.every(p=>evaluate(p,m)))continue;models++;if(evaluate(goal,m))positive++;else{negative++;if(!counterexample)counterexample=m;}}
 const status=!models?"inconsistent premises":!negative?"deductive":!positive?"contradicted":"not entailed";
 return {status,models,positive,negative,counterexample,premises:lines,conclusion,qualification:"Validity is conditional on the supplied premises. This does not establish their biblical truth. Inconsistent premises are not used to prove arbitrary conclusions."};
}
export const LOGIC_CASES=[
["A -> B\nA","B","deductive"],["A -> B\n!B","!A","deductive"],["A -> B\nB","A","not entailed"],["A -> B\n!A","!B","not entailed"],["A -> B\nB -> C","A -> C","deductive"],["A | B\n!A","B","deductive"],["A & B","A","deductive"],["A\nB","A & B","deductive"],["A","A | B","deductive"],["A\n!A","B","inconsistent premises"],["A","!A","contradicted"],["A -> B","B -> A","not entailed"],["A -> B","!B -> !A","deductive"],["A | B","A","not entailed"],["A -> B\nB -> C\nA","C","deductive"],["A -> B\nA -> !B","!A","deductive"],["A | B\n!B","A","deductive"],["!A & !B","!A","deductive"],["A -> B\n!B","A","contradicted"],["A -> B\nC","B","not entailed"],["A -> B\nB -> A","A","not entailed"],["A -> B\n!A -> B","B","deductive"],["A | B\nA -> C\nB -> C","C","deductive"],["A -> B\nA -> C\nA","B & C","deductive"],["A -> B\n!B | C\nA","C","deductive"],["A -> B\nB -> C\n!C","!A","deductive"],["A | B\n!A\n!B","C","inconsistent premises"],["A & B","!B","contradicted"],["A -> B\nB","!A","not entailed"],["A -> B\n!B -> C\n!C","B","deductive"]];
export function logicBenchmark(){const results=LOGIC_CASES.map(([p,c,expected])=>({premises:p,conclusion:c,expected,actual:evaluateArgument(p,c).status}));return {passed:results.filter(r=>r.actual===r.expected).length,total:results.length,results};}
