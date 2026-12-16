// Explicit observation sets only. No probabilistic claims or automatic theological verdicts.
export function summarizeObservations(rows){
 if(!Array.isArray(rows)||!rows.length||rows.length>100)throw Error("Provide 1–100 observations.");
 const seen=new Set();let support=0,counter=0,unknown=0;
 for(const r of rows){const ref=String(r.ref||"").trim().toLowerCase();if(!ref||seen.has(ref))throw Error("Each observation needs a distinct source reference.");seen.add(ref);if(r.status==="support")support++;else if(r.status==="counter")counter++;else if(r.status==="unknown")unknown++;else throw Error("Invalid observation status.");}
 return {support,counter,unknown,total:rows.length,assessment:counter?"counterexample recorded":support?"pattern in supplied observations":"insufficient evidence",qualification:"A selected sample does not establish a universal rule. Source labels are user judgments, not verified entailment."};
}
export function compareExplanations(observations,hypotheses){
 if(!Array.isArray(observations)||!observations.length||observations.length>30||new Set(observations).size!==observations.length||!Array.isArray(hypotheses)||!hypotheses.length||hypotheses.length>10)throw Error("Provide distinct observations and 1–10 hypotheses.");
 return hypotheses.map(h=>{const statuses=observations.map(o=>h.coverage?.[o]||"unknown");if(statuses.some(s=>!["explains","conflicts","unknown"].includes(s)))throw Error("Invalid coverage.");return {name:h.name,explains:statuses.filter(s=>s==="explains").length,conflicts:statuses.filter(s=>s==="conflicts").length,unknown:statuses.filter(s=>s==="unknown").length};}).sort((a,b)=>a.conflicts-b.conflicts||b.explains-a.explains);
}
export const EVIDENCE_EXAMPLE={observations:["Job suffers despite upright character (Job 1:8-12)","Man born blind not attributed to his or parents' sin (John 9:1-3)","Covenant disobedience can bring suffering (Deuteronomy 28:15-24)"],hypotheses:[{name:"All suffering is punishment for personal sin",coverage:{}},{name:"Suffering has multiple possible explanations",coverage:{}}]};
EVIDENCE_EXAMPLE.hypotheses[0].coverage=Object.fromEntries(EVIDENCE_EXAMPLE.observations.map((o,i)=>[o,i===2?"explains":"conflicts"]));
EVIDENCE_EXAMPLE.hypotheses[1].coverage=Object.fromEntries(EVIDENCE_EXAMPLE.observations.map(o=>[o,"explains"]));
