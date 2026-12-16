// Explicit spelling alternatives, only in entity slots. No broad fuzzy guessing or reference edits.
export const NAME_TYPOS=[["moses","mosses","mosess"],["abraham","abrahm","abrahham"],["samuel","samuell","samual"],["isaac","issac","isaack"],["jacob","jacobb","jakob"],["joseph","josehp","joseh"],["peter","petre","peterre"],["paul","paull","pauul"],["aaron","aaronn","arron"],["miriam","miriamm","mirriam"],["hannah","hannnah","hanah"],["rebekah","rebeka","rebbekah"],["zipporah","ziporah","zipporrah"],["elkanah","elkanha","elkanahh"],["zechariah","zecharaiah","zechariaah"],["elijah","elijha","elijjah"],["elisha","elishaa","elihsa"],["nehemiah","nehemia","nehemiaah"],["ezra","ezraa","ezrra"],["nicodemus","nicodmeus","nicodemuss"]];
const key=s=>String(s??"").toLowerCase().trim();
export function correctPersonSpelling(value){const k=key(value);const hits=NAME_TYPOS.filter(([, ...alts])=>alts.includes(k));return hits.length===1?hits[0][0]:null;}
export function grammarQuestion(q,resolve){
 const m=q.match(/^(?:who (?:is |was )?)(.+?) (?:mom|dad)$/i);if(m){const e=resolve(m[1].replace(/'s$/i,""));if(e)return "Who was the "+(/dad$/i.test(q)?"father":"mother")+" of "+e;}
 const p=q.match(/^where (.+?) (born|raised)$/i);if(p){const e=resolve(p[1].replace(/^(?:was|is) /i,""));if(e)return "Where was "+e+" "+p[2].toLowerCase();}
 const s=q.match(/^who (.+?) married$/i);if(s){const e=resolve(s[1]);if(e)return "Who was the spouse of "+e;}
 return null;
}
