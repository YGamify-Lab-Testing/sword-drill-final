import {evaluateArgument} from "./formalLogic";
// A restricted English argument grammar. Propositions are opaque user assumptions, not verified biblical claims.
export function evaluateEnglishArgument(input){
 const raw=String(input??"").trim();
 if(!/^(?:evaluate|check|test) (?:this |the )?argument:/i.test(raw))return null;
 const body=raw.replace(/^(?:evaluate|check|test) (?:this |the )?argument:\s*/i,"");
 if(raw.length>1000)throw Error("Use at most 1000 characters.");
 const segments=body.split(";").map(s=>s.trim().replace(/[.!?]+$/,""));
 if(segments.length<2||segments.length>13||segments.some(s=>!s)||!/^therefore\s+/i.test(segments.at(-1)))throw Error("Separate premises with semicolons and begin the final conclusion with therefore.");
 const conclusion=segments.pop().replace(/^therefore\s+/i,"");
 // Preserve the existing symbolic form.
 if([...segments,conclusion].every(s=>/^[!A-Za-z0-9_ \->|&]+$/.test(s)&&/^(?:!?[A-Za-z]\w*)(?:\s+(?:->|\||&)\s+!?[A-Za-z]\w*)?$/.test(s))){
   return {...evaluateArgument(segments.join("\n"),conclusion),mapping:[]};
 }
 const atoms=new Map();
 function literal(s){
   let label=s.trim().replace(/\s+/g," ").toLowerCase(),negative=false;
   if(label.startsWith("not ")){negative=true;label=label.slice(4).trim();}
   if(!label||label.length>120||!/^[\p{L}\p{N}][\p{L}\p{N} '\-]*$/u.test(label)||/\b(?:if|then|therefore|unless|except|not|and|or|all|every|some|none|no)\b/i.test(label))throw Error("Use short unambiguous propositions; only explicit 'not' and 'if …, then …' are supported. Quantifiers and compound clauses require the formal lab.");
   if(!atoms.has(label)){if(atoms.size===10)throw Error("Maximum 10 distinct propositions.");atoms.set(label,"P"+(atoms.size+1));}
   return (negative?"!":"")+atoms.get(label);
 }
 function expression(s){
   const m=s.match(/^if (.+?),?\s+then (.+)$/i);
   return m?literal(m[1])+" -> "+literal(m[2]):literal(s);
 }
 const premises=segments.map(expression),goal=expression(conclusion);
 return {...evaluateArgument(premises.join("\n"),goal),mapping:[...atoms].map(([label,symbol])=>({symbol,label}))};
}
export function formatEnglishArgument(result){
 return [result.status+".",result.mapping.length?"Proposition mapping:\n"+result.mapping.map(x=>x.symbol+" = "+x.label).join("\n"):"", "Formal premises: "+result.premises.join("; "), "Formal conclusion: "+result.conclusion,result.models+" consistent assignments; "+result.negative+" countermodels.",result.counterexample?"Countermodel: "+JSON.stringify(result.counterexample):"",result.qualification,"The English parser does not verify meanings, synonyms, or the truth of the premises."].filter(Boolean).join("\n\n");
}
