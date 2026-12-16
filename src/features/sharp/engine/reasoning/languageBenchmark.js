import {runReasoningBenchmark} from "./benchmark";
import {rewriteNaturalQuestion} from "./naturalLanguage";
import {resolveEntity,answerReasoning,mentionedPeople} from "./index";
import {routeCatalogStudy,applyCatalogStudy} from "./catalogStudy";
import {topicAlias,personAlias,vocabularyQuestion} from "./vocabulary";
import {ambiguousIdentity} from "./ambiguity";
import {splitQuestions} from "./decomposition";
import {evaluateEnglishArgument} from "./englishArgument";
import {resolveFollowUp} from "../context/followUp";
import {correctPersonSpelling,grammarQuestion} from "./spelling";
const graph=[
["Who fathered Samuel?","Elkanah","1 Samuel 1:19-20"],["Who gave birth to Samuel?","Hannah","1 Samuel 1:20"],["Who was the dad of Isaac?","Abraham","Genesis 21:3"],["Who was the mom of Manasseh?","Asenath","Genesis 41:50-51"],["Who did Moses marry?","Zipporah","Exodus 2:21"],["What children did Eli have?","Hophni","1 Samuel 1:3"],["Where did Jesus grow up?","Nazareth","Luke 4:16"],["What was Paul's birthplace?","Tarsus","Acts 22:3"],["Who took over after Felix?","Festus","Acts 24:27"],["What office did Ezra hold?","scribe","Ezra 7:6"],["Did Jesus descend from Abraham?","Matthew's genealogy","Matthew 1:1"],["Did Moses and Miriam share a parent?","Yes.","Numbers 26:59"],["Did Boaz marry Ruth?","Yes.","Ruth 4:13"],["Was Abraham Jacob's grandparent?","Yes.","Genesis 21:3"],["Was Jacob Abraham's grandchild?","Yes.","Genesis 21:3"],["Could you tell me who gave birth to Samuel?","Hannah","1 Samuel 1:20"],["Who did Abraham have as a spouse?","Sarah","Genesis 17:15"],["Which people were Samuel's parents?","Hannah","1 Samuel 1:20"],["Was Jesus descended from Abraham?","Matthew's genealogy","Matthew 1:1"],["Which relationship connects Peter and Andrew?","siblings","Matthew 4:18"]
];
const catalog=[
["Does scripture teach that all suffering is punishment for personal sin?","claim","All suffering is punishment for personal sin"],["Was every instance of suffering caused by personal sin?","claim","All suffering is punishment for personal sin"],["Did women ever prophesy in Scripture?","claim","Women never prophesied in Scripture"],["Did Jesus ever receive worship?","claim","Jesus never received worship"],["Did Paul ever enter a synagogue?","claim","Paul never entered a synagogue"],["Did the apostles ever disagree?","claim","The apostles never disagreed"],["Did Jesus ever pray alone?","claim","Jesus never withdrew to pray"],["Does the Bible say that ancestry alone determines salvation?","claim","Ethnic ancestry alone determines salvation"],["What are the different views on the Sabbath?","positions","Sabbath"],["What are different interpretations of the Godhead?","positions","Godhead"],["What are different views on apostasy?","positions","Apostasy"],["What are the different views on baptism?","positions","Baptism"],["What are the different interpretations of food laws?","positions","Food laws"],["Is Nathan the prophet the same person as Nathan son of David?","identity","Nathan"],["Is Joseph son of Jacob the same person as Joseph husband of Mary?","identity","Joseph"],["Are James son of Zebedee and James son of Alphaeus the same person?","identity","James"],["Is Simon Peter the same as Simon the Zealot?","identity","Simon"],["Is John the Baptist the same person as John son of Zebedee?","identity","John"],["What other explanations are there for suffering?","explanations","Suffering"],["Why can people suffer for different reasons?","explanations","Suffering"]
];
const negatives=["Who fathered Darth Vader?","Who did Moses not marry?","Who gave birth to Samuel in 1 Samuel 1:20?","Who fathered \"Samuel\"?","Invent who fathered Samuel","Does Scripture teach that suffering is never caused by sin?","Who took over after him?","Did Jacob descend from Jacob?","What are the different views on astrology?","Who gave birth to an unknown person?"];

// Expected results are fixed independently of runtime catalogs. Fixture verses only test routing and coverage, never textual truth.
export function runLanguageBenchmark(){
 const base=runReasoningBenchmark(),results=[...base.results.map(r=>({...r,stage:"12D"}))];
 const check=(stage,question,expected,fn)=>{let actual;try{actual=fn();}catch(e){actual="ERROR: "+String(e.message||e);}results.push({stage,question,expected:String(expected),actual:String(actual),pass:actual===expected});};
 const route=q=>routeCatalogStudy(rewriteNaturalQuestion(q,resolveEntity)||q);
 const label=r=>r?.kind+":"+(r?.row?.claim||r?.row?.name||r?.row?.topic);
 const graphCheck=(stage,q,word,ref)=>check(stage,q,true,()=>{const a=answerReasoning(q)?.[0];return !!a&&a.text.includes(word)&&a.facts.some(f=>f.reference===ref);});
 graph.forEach(([q,word,ref])=>graphCheck("12E.1",q,word,ref));
 catalog.forEach(([q,k,v])=>check("12E.1",q,k+":"+v,()=>label(route(q))));
 negatives.forEach(q=>check("12E.1",q,null,()=>rewriteNaturalQuestion(q,resolveEntity)));
 const vocabulary=[
 ["seventh-day sabbath","Sabbath"],["sabbath observance","Sabbath"],["sabbath keeping","Sabbath"],
 ["nature of the godhead","Godhead"],["divine persons","Godhead"],["falling away from faith","Apostasy"],["falling away from the faith","Apostasy"],
 ["water baptism","Baptism"],["christian baptism","Baptism"],["biblical dietary laws","Food laws"],["clean and unclean foods","Food laws"],
 ["being saved","Salvation"],["salvation through christ","Salvation"],["covenant continuity","Covenant"],["continuity of the covenants","Covenant"],
 ["resurrection of the dead","Resurrection"],["rising from the dead","Resurrection"],["divine judgment","Judgment"],["judgment of deeds","Judgment"],
 ["gifts of the spirit","Spiritual gifts"],["gifts of the holy spirit","Spiritual gifts"],["divine election","Election"],["god's choosing","Election"],["kingdom of the messiah","Messianic kingdom"],["messiah's kingdom","Messianic kingdom"]
 ];
 vocabulary.forEach(([alias,topic])=>{const q="Compare the readings on "+alias;check("12E.2",q,"positions:"+topic,()=>label(route(q)));});
 const people=[["Abram","Abraham"],["Cephas","Peter"],["Simon Peter","Peter"],["Saul of Tarsus","Paul"],["Apostle Paul","Paul"],["Yeshua","Jesus"],["Jesus Christ","Jesus"],["Christ Jesus","Jesus"],["John the Baptizer","John the Baptist"],["Joshua son of Nun","Joshua"],["Moses son of Amram","Moses"],["Aaron son of Amram","Aaron"],["Isaac son of Abraham","Isaac"],["Jacob son of Isaac","Jacob"],["Samuel son of Elkanah","Samuel"]];
 people.forEach(([a,b])=>check("12E.2","Entity alias: "+a,b,()=>resolveEntity(a)));
 ["the law","spirit","kingdom","faith and baptism","Israel","the church","Jesus is God"].forEach(a=>check("12E.2","Topic alias: "+a,null,()=>topicAlias(a)));
 ["Nathan","Joseph","James","Judas","Saul","Mary","Simon","Herod","Philip","Zechariah","John","Joshua","Ananias","Tamar","Jonathan","Micaiah","Zedekiah","Azariah"].forEach(name=>check("12E.3","Who was "+name+"?",name,()=>ambiguousIdentity("Who was "+name+"?")?.name||null));
 ["Who was John the Baptist?","John 1:1","Identify Nathan","Who was Moses?","Who was Joseph's father?","Is Nathan the prophet the same person as Nathan son of David?"].forEach(q=>check("12E.3",q,null,()=>ambiguousIdentity(q)));
 const split=[["Who was Moses? Who was Aaron?",2],["Who was Samuel's father; who was his mother?",2],["Who was Peter and where was Paul born?",2],["Who was Moses? Who was Aaron? Who was Miriam?",3],["Were Moses and Aaron siblings?",1],["What is the difference between faith and works?",1],["Explain John 1:1 and who was John?",1],["Who said \"who is this?\" and who heard it?",1],["Who was Moses? Who was Aaron? Who was Paul? Who was Peter?",1],["If A then B; A; therefore B",1],["Who was Moses also who was Aaron?",2]];
 split.forEach(([q,n])=>check("12E.4",q,n,()=>splitQuestions(q).length));
 const args=[["Evaluate argument: If a person repents, then a person turns; a person repents; therefore a person turns","deductive"],["Check this argument: If a person repents then a person turns; a person turns; therefore a person repents","not entailed"],["Evaluate argument: If a person repents then a person turns; not a person turns; therefore not a person repents","deductive"],["Test argument: rain falls; not rain falls; therefore ground is wet","inconsistent premises"],["Evaluate argument: A -> B; A; therefore B","deductive"],["Evaluate argument: rain falls; therefore not rain falls","contradicted"]];
 args.forEach(([q,e])=>check("12E.5",q,e,()=>evaluateEnglishArgument(q)?.status));
 ["Evaluate argument: all people repent; therefore people turn","Evaluate argument: rain falls; therefore rain falls and ground is wet","Evaluate argument: if rain falls then ground is wet; therefore","Evaluate argument: rain falls; rain stops","Evaluate argument: rain does not fall; therefore ground is dry"].forEach(q=>check("12E.5",q,"rejected",()=>{try{evaluateEnglishArgument(q);return "accepted";}catch{return "rejected";}}));
 check("12E.5","What is repentance?",null,()=>evaluateEnglishArgument("What is repentance?"));
 const state={activeDomain:"bible",activeEntityIds:["Moses"],activeReferences:["Exodus 2:1"],lastResolvedQuestion:"Who was Moses?"};
 const follow=[["Who was his father?",{},"Who was the father of Moses"],["And his siblings?",{},"Who were the siblings of Moses"],["Where was he born?",{},"Where was Moses born"],["Who did he marry?",{},"Who was the spouse of Moses"],["What about Aaron?",{},"Who was Aaron?"],["What about verse 5?",{},"Exodus 2:5"],["Explain the next verse",{},"Explain Exodus 2:2"],["Show previous verse",{activeReferences:["Exodus 2:2"]},"Exodus 2:1"],["Who was his father?",{activeEntityIds:["Moses","Aaron"]},"clarify"],["Who was his father?",{pendingClarification:"Which person?"},"clarify"],["Show next verse",{activeReferences:["Exodus 2:1","Exodus 2:2"]},"clarify"],["Show verse 4",{activeReferences:["Exodus 2:1","Exodus 2:2"]},"Exodus 2:4"],["Show verse 4",{activeReferences:["Exodus 2:1","Genesis 2:2"]},"clarify"],["Show previous verse",{},"clarify"],["Who was his father?",{activeDomain:"app"},"clarify"],["Show John 3:16",{},null],["Who was Moses?",{},null],["Where was he born?",{activeEntityIds:[]},"clarify"]];
 follow.forEach(([q,over,e])=>check("12E.6",q+" [context "+JSON.stringify(over)+"]",e,()=>{const r=resolveFollowUp(q,{...state,...over},resolveEntity,n=>mentionedPeople(n).includes(n));return r?.clarification?"clarify":r?.question??null;}));
 const typos=[["moses","mosses","mosess"],["abraham","abrahm","abrahham"],["samuel","samuell","samual"],["isaac","issac","isaack"],["jacob","jacobb","jakob"],["joseph","josehp","joseh"],["peter","petre","peterre"],["paul","paull","pauul"],["aaron","aaronn","arron"],["miriam","miriamm","mirriam"],["hannah","hannnah","hanah"],["rebekah","rebeka","rebbekah"],["zipporah","ziporah","zipporrah"],["elkanah","elkanha","elkanahh"],["zechariah","zecharaiah","zechariaah"],["elijah","elijha","elijjah"],["elisha","elishaa","elihsa"],["nehemiah","nehemia","nehemiaah"],["ezra","ezraa","ezrra"],["nicodemus","nicodmeus","nicodemuss"]];
 typos.forEach(([name,...alts])=>alts.forEach(a=>check("12E.7","Spelling: "+a,name,()=>correctPersonSpelling(a))));
 ["Moses 1:1","Moses not","Saul","Mary","John","Moshe","Eli","Pauline","Jesus","Unknown"].forEach(q=>check("12E.7","Spelling: "+q,null,()=>correctPersonSpelling(q)));
 [["Who Samuel mom","Who was the mother of Samuel"],["Who Samuel's dad","Who was the father of Samuel"],["Where Jesus raised","Where was Jesus raised"],["Who Moses married","Who was the spouse of Moses"]].forEach(([q,e])=>check("12E.7",q,e,()=>rewriteNaturalQuestion(q,resolveEntity)));
 const integrated=[
 ["Who was the mother of samuell?","Hannah","1 Samuel 1:20"],["Who was the father of issac?","Abraham","Genesis 21:3"],["Who did mosses marry?","Zipporah","Exodus 2:21"],["Who was abrahm's spouse?","Sarah","Genesis 17:15"],
 ["Who was the mother of jacobb?","Rebekah","Genesis 25:26"],["What office did ezrra hold?","scribe","Ezra 7:6"],["Who was nehemia?","governor","Nehemiah 5:14"],["Who was nicodmeus?","Pharisee","John 3:1"],
 ["Who did Moses son of Amram marry?","Zipporah","Exodus 2:21"],["Did Yeshua descend from Abram?","Matthew's genealogy","Matthew 1:1"],["Who was the dad of Samuel son of Elkanah?","Elkanah","1 Samuel 1:19-20"],["Who was the mom of Samuel son of Elkanah?","Hannah","1 Samuel 1:20"],
 ["Where did Christ Jesus grow up?","Nazareth","Luke 4:16"],["What was Saul of Tarsus's birthplace?","Tarsus","Acts 22:3"],["Did Cephas and Andrew share a parent?","Yes.","Matthew 4:18"],["Who fathered issac?","Abraham","Genesis 21:3"],
 ["Who samual dad","Elkanah","1 Samuel 1:19-20"],["Who samual mom","Hannah","1 Samuel 1:20"],["Where paull born","Tarsus","Acts 22:3"],["Who mosess married","Zipporah","Exodus 2:21"]
 ];
 integrated.forEach(([q,word,ref])=>graphCheck("12E.8",q,word,ref));
 [["Who was Samuel's father? Who was Samuel's mother?",["Elkanah","Hannah"]],["Who was Moses? Who was Aaron? Who was Miriam?",["Moses","Aaron","Miriam"]],["Who was Samuel's father; who was the king of Mars?",["Elkanah","could not resolve"]],["Who was the dad of Isaac? Where did Jesus grow up?",["Abraham","Nazareth"]]].forEach(([q,words])=>check("12E.8",q,true,()=>{const a=answerReasoning(q);return !!a&&a.length===words.length&&a.every((x,i)=>x.text.includes(words[i]));}));
 const parse=ref=>{const m=ref.match(/^(.+) (\d+):(\d+)$/);return m?[{book:m[1],chapter:Number(m[2]),verse:Number(m[3])}]:[];};
 const bible=(missing="",invalid="")=>({get:p=>{const reference=p.book+" "+p.chapter+":"+p.verse;return reference===missing?[]:[{id:reference,reference,type:"scripture",text:"fixture",translation:"TEST"}];},validate:v=>v.reference!==invalid});
 const sourceCases=[
 ["Did Jesus ever receive worship?","catalog-claim","Matthew 14:33","",""],
 ["What are different views on biblical dietary laws?","catalog-positions","Leviticus 11:2","",""],
 ["Is Nathan the prophet the same person as Nathan son of David?","catalog-identity","2 Samuel 5:14","",""],
 ["Why can people suffer for different reasons?","catalog-explanations","John 9:2","",""],
 ["Does scripture teach that all suffering is punishment for personal sin?","limitation","", "John 9:2",""],
 ["Did Jesus ever receive worship?","limitation","","","Matthew 14:33"],
 ["Compare positions on Sabbath","catalog-positions","Colossians 2:17","",""],
 ["Identify John","catalog-identity","Luke 1:13","",""],
 ["Investigate claim The sky is made of gold","limitation","","",""],
 ["Evaluate the suffering pattern","catalog-pattern","Job 1:13","",""]
 ];
 sourceCases.forEach(([q,e,ref,missing,invalid])=>check("12E.8",q+" [evidence fixture "+(missing||invalid||"complete")+"]",true,()=>{const p={};const rewritten=rewriteNaturalQuestion(q,resolveEntity)||q;const matched=applyCatalogStudy(p,bible(missing,invalid),rewritten,parse);return matched&&(e==="limitation"?p.responseType==="limitation"&&!p.primaryClaims.length&&!p.supportingEvidence.length:p.reasoningSteps?.[0]?.rule===e&&p.supportingEvidence.some(v=>v.reference===ref));}));
 return {total:results.length,passed:results.filter(r=>r.pass).length,results,kind:"Authored reasoning, language-routing, ambiguity, decomposition, argument, follow-up, spelling and fixture evidence checks; not a blind accuracy estimate or live Bible-pack audit."};
}
