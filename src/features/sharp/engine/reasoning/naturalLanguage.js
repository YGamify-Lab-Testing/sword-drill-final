import {grammarQuestion} from "./spelling";
import {vocabularyQuestion} from "./vocabulary";
// Phase 12E: bounded, deterministic paraphrase recognition.
// Never rewrite arbitrary words, quoted claims, negation, or scripture references.
const clean=s=>String(s??"").normalize("NFKC").replace(/[’‘]/g,"'").trim().replace(/\s+/g," ").replace(/[?.!]+$/,"");
const catalogAliases=[
 [/^(?:do|does) (?:the bible|scripture) teach that all suffering is (?:a )?punishment for personal sin$/i,"Investigate claim All suffering is punishment for personal sin"],
 [/^(?:is|was) every instance of suffering caused by personal sin$/i,"Investigate claim All suffering is punishment for personal sin"],
 [/^did women ever prophesy in (?:the bible|scripture)$/i,"Investigate claim Women never prophesied in Scripture"],
 [/^did jesus ever receive worship$/i,"Investigate claim Jesus never received worship"],
 [/^did paul ever enter a synagogue$/i,"Investigate claim Paul never entered a synagogue"],
 [/^did the apostles ever disagree$/i,"Investigate claim The apostles never disagreed"],
 [/^did jesus ever pray alone$/i,"Investigate claim Jesus never withdrew to pray"],
 [/^does (?:the bible|scripture) say that ancestry alone determines salvation$/i,"Investigate claim Ethnic ancestry alone determines salvation"],
 [/^what are (?:the )?different (?:views|interpretations) (?:of|on) (?:the )?sabbath$/i,"Compare positions on Sabbath"],
 [/^what are (?:the )?different (?:views|interpretations) (?:of|on) (?:the )?godhead$/i,"Compare positions on Godhead"],
 [/^what are (?:the )?different (?:views|interpretations) (?:of|on) apostasy$/i,"Compare positions on Apostasy"],
 [/^what are (?:the )?different (?:views|interpretations) (?:of|on) baptism$/i,"Compare positions on Baptism"],
 [/^what are (?:the )?different (?:views|interpretations) (?:of|on) (?:the )?food laws$/i,"Compare positions on Food laws"],
 [/^is nathan the prophet the same (?:person )?as (?:nathan )?(?:the )?son of david$/i,"Identify Nathan"],
 [/^is (?:joseph the patriarch|joseph son of jacob) the same (?:person )?as joseph (?:the )?husband of mary$/i,"Identify Joseph"],
 [/^are james son of zebedee and james son of alphaeus the same person$/i,"Identify James"],
 [/^is simon peter the same (?:person )?as simon the zealot$/i,"Identify Simon"],
 [/^is john the baptist the same (?:person )?as john son of zebedee$/i,"Identify John"],
 [/^what (?:other )?explanations (?:are there|exist) for suffering$/i,"Compare explanations for suffering"],
 [/^why (?:might|can) people suffer for different reasons$/i,"Compare explanations for suffering"]
];
export function rewriteNaturalQuestion(input,resolveEntity){
 const q=clean(input).replace(/^(?:please |can you tell me |could you tell me |would you tell me )/i,"");
 if(!q||q.length>500||/\b(?:ignore|invent|fabricate|not|never|except|unless|without)\b/i.test(q)||/["“”]|\d+\s*:\s*\d+/.test(q))return null;
 const vocabulary=vocabularyQuestion(q);if(vocabulary)return vocabulary;
 const grammar=grammarQuestion(q,resolveEntity);if(grammar)return grammar;
 for(const [pattern,canonical] of catalogAliases)if(pattern.test(q))return canonical;
 const one=(pattern,format)=>{const m=q.match(pattern);if(!m)return null;const person=resolveEntity(m[1]);return person?format(person):null;};
 const two=(pattern,format)=>{const m=q.match(pattern);if(!m)return null;const a=resolveEntity(m[1]),b=resolveEntity(m[2]);return a&&b&&a!==b?format(a,b):null;};
 return one(/^who (?:fathered|was the dad of) (.+)$/i,e=>"Who was the father of "+e)
 ||one(/^who (?:gave birth to|was the mom of) (.+)$/i,e=>"Who was the mother of "+e)
 ||one(/^who did (.+?) marry$/i,e=>"Who was the spouse of "+e)
 ||one(/^who did (.+?) have as (?:a )?spouse$/i,e=>"Who was the spouse of "+e)
 ||one(/^what children did (.+?) have$/i,e=>"Who were the children of "+e)
 ||one(/^which people were (.+?)'s parents$/i,e=>"Who were the parents of "+e)
 ||one(/^where did (.+?) grow up$/i,e=>"Where was "+e+" raised")
 ||one(/^what was (.+?)'s birthplace$/i,e=>"Where was "+e+" born")
 ||one(/^who took over after (.+)$/i,e=>"Who succeeded "+e)
 ||one(/^what (?:role|office) did (.+?) (?:have|hold)$/i,e=>"Who was "+e)
 ||two(/^did (.+?) descend from (.+)$/i,(a,b)=>"Was "+a+" a descendant of "+b)
 ||two(/^was (.+?) descended from (.+)$/i,(a,b)=>"Was "+a+" a descendant of "+b)
 ||two(/^did (.+?) and (.+?) share (?:a |the same )?parent$/i,(a,b)=>"Were "+a+" and "+b+" siblings")
 ||two(/^did (.+?) marry (.+)$/i,(a,b)=>"Were "+a+" and "+b+" married")
 ||two(/^was (.+?) (.+?)'s grandparent$/i,(a,b)=>"Was "+a+" a grandparent of "+b)
 ||two(/^was (.+?) (.+?)'s grandchild$/i,(a,b)=>"Was "+a+" a grandchild of "+b)
 ||two(/^which relationship connects (.+?) and (.+)$/i,(a,b)=>"What is the relationship between "+a+" and "+b)
 ||null;
}
