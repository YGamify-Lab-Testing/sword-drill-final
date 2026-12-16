// Split only independent interrogatives. Never split quoted text, references or logical operators.
const interrogative=/^(?:who|what|where|when|why|how|was|were|is|are|did|does|do|can|should)\b/i;
export function splitQuestions(input){
 const raw=String(input??"").trim();
 if(!raw||raw.length>1200||/["“”]|\d+\s*:\s*\d+|\b(?:therefore|premise|conclusion)\b/i.test(raw))return [raw];
 const parts=raw.split(/(?:\?\s*|;\s*|\s+(?:and|also)\s+)(?=(?:who|what|where|when|why|how|was|were|is|are|did|does|do|can|should)\b)/i).map(s=>s.trim().replace(/[,;]+$/,""));
 if(parts.length<2||parts.length>3||parts.some(s=>!interrogative.test(s)))return [raw];
 return parts;
}
