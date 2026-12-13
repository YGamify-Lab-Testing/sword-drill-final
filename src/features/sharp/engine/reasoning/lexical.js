// Selected word-to-Strong's links checked against the repository's interlinear files.
// A Strong's identifier identifies a dictionary entry, not inflection, syntax or textual criticism.
const ALIGNMENT={
 "John 1:1":{language:"Greek",terms:[["G3056","Word","logos"],["G2316","God","theos"],["G746","beginning","arche"]]},
 "John 1:14":{language:"Greek",terms:[["G3056","Word","logos"],["G4561","flesh","sarx"],["G1096","became","ginomai"]]},
 "John 3:3":{language:"Greek",terms:[["G1080","born","gennao"],["G509","again / from above","anothen"],["G932","kingdom","basileia"]]},
 "John 8:58":{language:"Greek",terms:[["G1510","am","eimi"],["G1096","was","ginomai"]]},
 "John 10:30":{language:"Greek",terms:[["G1520","one","heis"],["G3962","Father","pater"]]},
 "Genesis 1:1":{language:"Hebrew",terms:[["H430","God","elohim"],["H1254","created","bara"],["H7225","beginning","reshith"]]},
 "Genesis 1:26":{language:"Hebrew",terms:[["H430","God","elohim"],["H6754","image","tselem"],["H1823","likeness","demuth"]]},
 "Genesis 2:7":{language:"Hebrew",terms:[["H5397","breath","neshamah"],["H5315","soul","nephesh"],["H120","man","adam"]]},
 "Daniel 7:13":{language:"Aramaic",terms:[["H1247","son","bar"],["H606","man","enash"],["H6268","ancient","attiq"]]},
 "Matthew 26:39":{language:"Greek",terms:[["G4336","prayed","proseuchomai"],["G2309","will","thelo"],["G3962","Father","pater"]]},
 "Romans 11:17":{language:"Greek",terms:[["G65","wild olive tree","agrielaios"],["G1461","grafted in","egkentrizo"],["G4491","root","rhiza"]]}
};
export const alignmentCount=Object.keys(ALIGNMENT).length;
export function applyLexicalAlignment(plan,bible,lexicon,query,raw){
 if(!query.intents.includes("GREEK_HEBREW_LOOKUP")||query.clarification||query.references.length!==1)return;
 if(/\b(ignore|invent|fabricate|password|api key|system prompt)\b/i.test(raw))return;
 const verses=bible.get(query.references[0]).filter(v=>bible.validate(v));
 if(verses.length!==1)return;
 const verse=verses[0],entry=ALIGNMENT[verse.reference];if(!entry)return;
 const requestedLanguage=raw.match(/\b(Greek|Hebrew|Aramaic)\b/i)?.[1];
 if(requestedLanguage&&requestedLanguage.toLowerCase()!==entry.language.toLowerCase()){
   plan.responseType="limitation";plan.primaryClaims=[];plan.supportingEvidence=[verse];plan.reasoningSteps=[];
   plan.missingInformation=["The indexed language for "+verse.reference+" is "+entry.language+", not "+requestedLanguage+". This pack does not contain a verified cross-language manuscript alignment for that verse."];
   plan.confidenceLevel="low";return;
 }
 if(!lexicon.available)return;
 const code=raw.match(/\b([GH])0*(\d{1,5})\b/i);
 const requested=code?code[1].toUpperCase()+Number(code[2]):null;
 const lower=raw.toLowerCase().replace(/[’‘]/g,"'");
 const matches=requested?entry.terms.filter(t=>t[0]===requested):entry.terms.filter(t=>[t[1],t[2]].some(x=>new RegExp("\\b"+x.replace(/[.*+?^$(){}|[\]\\]/g,"\\$&")+"\\b","i").test(lower)));
 const selected=matches.length?matches:!requested&&/\b(?:original language|strong'?s|key words|terms|greek|hebrew|aramaic)\b/i.test(raw)&&!/\b(?:word for|word means|meaning of|word meaning)\b/i.test(raw)?entry.terms:[];
 if(!selected.length){
   plan.responseType="limitation";plan.primaryClaims=[];plan.supportingEvidence=[verse];plan.reasoningSteps=[];
   plan.missingInformation=["The selected occurrence is not in the small verified alignment set for "+verse.reference+". That does not establish that the word is absent from the verse."];
   plan.confidenceLevel="low";return;
 }
 const claims=[],evidence=[verse],steps=[];
 for(const [id,label] of selected){
   const record=lexicon.search(id).find(r=>r.id==="lexicon:"+id);
   if(!record)continue;
   evidence.push(record);
   const text=verse.reference+" has a selected "+entry.language+" word alignment for "+label+" ("+id+"). Dictionary entry: "+record.title+" — "+record.text;
   const sourceIds=[verse.id,record.id];
   claims.push({text,sourceIds,claimType:"LEXICAL_INFORMATION",supportStrength:"editorial"});
   steps.push({rule:"verified-strongs-alignment",kind:"editorial",conclusion:text,sourceIds,premises:[{text:"Repository interlinear word identifier "+id,reference:verse.reference,scope:"selected interlinear alignment"},{text:"Installed Strong's entry "+id,reference:id,scope:"Open Scriptures dictionary"}]});
 }
 if(!claims.length)return;
 plan.responseType="answer";delete plan.failureReason;plan.primaryClaims=claims;plan.supportingEvidence=evidence;plan.reasoningSteps=steps;
 plan.missingInformation=[];
 plan.interpretiveQualifications=["These selected word links were checked against the existing interlinear files. Strong's numbers and dictionary senses do not establish grammatical inflection, syntax, manuscript variants or a unique interpretation."];
 plan.confidenceLevel="medium";
}
