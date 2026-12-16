import {DOMAINS} from '../data/biblicalKnowledgeStudies';
import {buildKnowledgeSession,shuffle} from './biblicalKnowledgeMastery';
import {buildSession as buildProphecySession} from './prophecyMastery';
export const TRACKS=[
 {id:'comprehensive',title:'Comprehensive biblical examination',detail:'18 questions: three per knowledge domain and three Christological prophecy studies.'},
 {id:'timeline',title:'Chronological reconstruction',detail:'Order biblical events by their broad narrative sequence.',view:'encyclopedia-timeline'},
 {id:'genealogy',title:'Genealogy & Bloodlines',detail:'Trace named relationships in the biblical genealogies.',view:'biblical-bloodlines',unlock:'bloodlines'},
 {id:'manuscripts',title:'Manuscript comparison',detail:'Distinguish witnesses, languages, and the limits of textual evidence.',view:'encyclopedia-manuscripts'},
 {id:'geography',title:'Geographical connections',detail:'Connect biblical locations, journeys, and events.',view:'bible-geoguesser'}
];
export const INTEGRATION_EXAMS=TRACKS.map(t=>t.id);
const order=(id,clue,answer,refs,explanation)=>({id,domain:'Historical chronology',prompt:'Arrange these events from earliest to latest in the biblical narrative.',clue,answer,options:answer,refs,explanation});
const mc=(id,domain,prompt,clue,answer,distractors,refs,explanation)=>({id,domain,prompt,clue,answer,options:[answer,...distractors],refs,explanation});
const questions={
 timeline:[
 order('timeline-patriarchs','Patriarchal narrative',['Abram called','Isaac born','Jacob leaves for Haran','Joseph sold by his brothers'],['Genesis 12:1-4','Genesis 21:1-3','Genesis 28:10','Genesis 37:28'],'Genesis places these episodes in successive generations.'),
 order('timeline-exodus','Exodus narrative',['Moses at the burning bush','Departure from Egypt','Crossing of the sea','Arrival at Sinai'],['Exodus 3:1-10','Exodus 12:31-42','Exodus 14:21-31','Exodus 19:1-2'],'These chapters supply the narrative order.'),
 order('timeline-kingdom','Kingdom and return',['David made king over Israel','Solomon dedicates the temple','Babylonians burn the temple','Cyrus authorizes rebuilding'],['2 Samuel 5:1-5','1 Kings 8:1-11','2 Kings 25:8-12','Ezra 1:1-4'],'The rebuilding authorization follows the destruction of Jerusalem.'),
 order('timeline-gospel','Major Gospel and Acts events',['Jesus is baptized','Jesus is crucified','Resurrection proclamation','Pentecost in Acts'],['Mark 1:9-11','Mark 15:24-25','Mark 16:1-8','Acts 2:1-4'],'These are broad narrative milestones, not disputed calendar dates.')],
 genealogy:[
 mc('genealogy-isaac','Genealogy','Who is identified as Isaac’s wife?','Genesis family relationships','Rebekah',['Rachel','Leah','Sarah'],['Genesis 24:67'],'Genesis explicitly identifies Rebekah as Isaac’s wife.'),
 mc('genealogy-obed','Genealogy','Who is named as Obed’s father in Ruth’s genealogy?','Line of David','Boaz',['Jesse','Salmon','Perez'],['Ruth 4:18-22'],'Ruth 4 names Boaz, Obed, Jesse and David in that order.'),
 mc('genealogy-judah','Genealogy','Which son of Jacob is named as the father of Perez and Zerah?','Matthew’s genealogy','Judah',['Levi','Joseph','Benjamin'],['Matthew 1:2-3'],'Matthew lists Judah and the twins born to Tamar.'),
 mc('genealogy-levi','Genealogy','Who is named as the father of Aaron and Moses in Exodus?','Levitical family','Amram',['Kohath','Gershon','Merari'],['Exodus 6:18-20'],'Exodus identifies Amram and Jochebed as the parents; this question tests the named relationship, not a claim of complete chronology.')],
 manuscripts:[
 mc('manuscript-lxx','Textual evidence','Which collection represents ancient Greek translations of Jewish scriptures?','Language and textual traditions','Septuagint',['Masoretic Text','Leningrad Codex','Peshitta'],[],'The Septuagint is a Greek translation tradition; the Peshitta is Syriac.'),
 mc('manuscript-p52','Textual evidence','Which witness is a small papyrus fragment of John 18?','Manuscript identification','Papyrus 52',['Codex Sinaiticus','Codex Vaticanus','Leningrad Codex'],['John 18:31-33','John 18:37-38'],'P52 is a fragment, not a complete Gospel. Its dating is estimated.'),
 mc('manuscript-compare','Textual evidence','What is the soundest first step when two manuscript witnesses differ?','Method of comparison','Identify the witnesses and compare the actual readings',['Assume the oldest witness is always correct','Treat every difference as a contradiction','Assume a translation is identical to its source'],[],'Evaluate actual readings, context and evidence rather than choosing automatically by age.'),
 mc('manuscript-gap','Textual evidence','What can be concluded if a verse is unavailable in an app’s manuscript dataset?','Coverage and evidence','Dataset absence alone does not establish manuscript omission',['The original author omitted it','Every manuscript omits it','The verse was definitely added later'],[],'A digital dataset may be incomplete. Check the witness and its coverage before drawing conclusions.')],
 geography:[
 mc('geography-journey','Biblical geography','Where did Abram settle near the oaks of Mamre?','Patriarchal geography','Hebron',['Jericho','Capernaum','Damascus'],['Genesis 13:18'],'Genesis associates Mamre with Hebron.'),
 mc('geography-jordan','Biblical geography','Which river did Israel cross before the Jericho narrative?','Joshua’s journey','Jordan',['Nile','Euphrates','Tigris'],['Joshua 3:14-17','Joshua 6:20'],'Joshua describes the crossing of the Jordan before Jericho.'),
 mc('geography-galilee','Biblical geography','Which town is associated with Jesus’ upbringing in Luke?','Galilean geography','Nazareth',['Bethlehem','Jerusalem','Hebron'],['Luke 4:16'],'Luke describes Nazareth as the place where Jesus had been brought up.'),
 mc('geography-acts','Biblical geography','Where did Paul and Silas travel after leaving Philippi, passing through Amphipolis and Apollonia?','Acts journey','Thessalonica',['Antioch','Caesarea','Ephesus'],['Acts 17:1'],'Acts names Thessalonica as their destination in this passage.')]
};
export function buildIntegratedSession(track,knowledge={},prophecy={},now=Date.now(),random=Math.random){
 if(track==='comprehensive'){
 const k=DOMAINS.flatMap(domain=>buildKnowledgeSession('exam',knowledge,domain,3,now,random).map(q=>({...q,domain,collection:'knowledge',refs:q.study.refs,explanation:q.study.context})));
 const p=buildProphecySession('exam',prophecy,'all',3,now,random).map(q=>({...q,domain:'Christological prophecies',collection:'prophecy',refs:[...new Set([...q.study.ot,...q.study.nt])],explanation:q.study.explanation+' '+q.study.context}));
 return shuffle([...k,...p],random);
 }
 return shuffle(questions[track]||[],random).map(q=>({...q,options:shuffle(q.options,random)}));
}
export function integratedCorrect(q,response){return Array.isArray(q.answer)?Array.isArray(response)&&q.answer.length===response.length&&q.answer.every((v,i)=>v===response[i]):q.answer===response;}
export function examBreakdown(results){const groups={};for(const r of results){const g=groups[r.q.domain]||{correct:0,total:0};g.total++;g.correct+=Number(r.correct);groups[r.q.domain]=g;}return groups;}
