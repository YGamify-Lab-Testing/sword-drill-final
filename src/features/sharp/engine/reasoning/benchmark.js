import {answerReasoning} from './index';
import {D_REL,D_STUDY,D_CATALOG} from './phase12dBenchmark';
import {routeCatalogStudy} from './catalogStudy';
import {matchComparison,matchConditional} from '../../data/reasoningStudies';
// Independently written expectations, not generated from the graph.
export const BENCHMARK=[
['Who were the children of Ishmael?','Nebaioth','Genesis 25:13'],['Who were the children of Esau?','Eliphaz son of Esau','Genesis 36:4'],['Who were the children of Gomer?','Ashkenaz','Genesis 10:3'],['Who were the parents of Cain?','Eve','Genesis 4:1'],['Who were the parents of Abel?','Adam','Genesis 4:1-2'],['Who were the children of Laban?','Rachel','Genesis 29:16'],['Who were the children of Bethuel?','Rebekah','Genesis 24:15'],['Who were the children of Haran?','Milcah','Genesis 11:29'],['Who were the children of Shem?','Elam','Genesis 10:22'],['Who were the children of Aram son of Shem?','Hul','Genesis 10:23'],['Who were the children of Eliphaz son of Esau?','Amalek','Genesis 36:12'],['Who was Nathan the prophet?','prophet','2 Samuel 7:2'],['Who was Gad the seer?','seer','2 Samuel 24:11'],['Who was Apollos?','eloquent','Acts 18:24'],['Who was Silas?','prophet','Acts 15:32'],
['Was Abraham a grandparent of Jacob?','Yes.','Genesis 21:3'],['Were Jacob and Esau siblings?','Yes.','Genesis 25:26'],['Was Shimei son of Gershon a descendant of Levi?','Yes.','Exodus 6:17'],['Was Jesus a descendant of Abraham?',"Matthew's genealogy",'Matthew 1:1'],['Was Abraham an ancestor of Ishmael?','Yes.','Genesis 16:15'],['Were Peter and Andrew siblings?','Yes.','Matthew 4:18'],['Where was Paul born?','Tarsus','Acts 22:3'],['Where was Jesus raised?','Nazareth','Luke 4:16'],['Who succeeded Moses?','Joshua','Joshua 1:1-2'],['Who were the children of Japheth?','Magog','Genesis 10:2'],
['Was Ishmael a sibling of Isaac?','Yes.','Genesis 16:15'],['Was Cain a sibling of Abel?','Yes.','Genesis 4:1'],['Was Ishmael a parent-sibling of Jacob?','Yes.','Genesis 16:15'],['Was Jacob a sibling-child of Ishmael?','Yes.','Genesis 25:26'],['Were Jacob and Nebaioth first cousins?','Yes.','Genesis 25:13'],['Were Rachel and Rebekah first cousins?',null,null],['Was Nathan the prophet a child of David?',null,null],['Was Cain a parent of Seth?',null,null],['Was Solomon a child of Moses?',null,null],['Was Jesus a biological child of Joseph husband of Mary?',null,null],['Was the resurrection of Jesus before the crucifixion of Jesus?','No.','Matthew 28:5-6']
];
const HISTORY_BENCHMARK=[
['Was Solomon begins temple construction before Solomon dedicates temple?','Yes.','1 Kings 8:1-11'],
['Was kingdom divides before fall of Samaria?','Yes.','2 Kings 17:5-6'],
['Was Cyrus issues rebuilding proclamation before Babylonian destruction of Jerusalem?','No.','Ezra 1:1-4'],
['Was fall of Samaria before second temple completed?','Yes.','Ezra 6:15-16'],
['Was flight into Egypt before visit of the Magi?','No.','Matthew 2:13-14'],
['Was birth of Jesus before baptism of Jesus?','Yes.','Matthew 1:25'],
['Was Stephen selected for service before death of Stephen?','Yes.','Acts 7:59-60'],
['Was Saul encounters Jesus before Jerusalem council?','Yes.','Acts 15:6-12'],
['Was Paul arrives in Rome before Paul arrested in Jerusalem?','No.','Acts 28:16'],
['Was death of Joseph before Exodus from Egypt?','Yes.','Exodus 12:41'],
['Was spies sent into Canaan before death of Moses?','Yes.','Deuteronomy 34:5'],
['Was crossing of the sea before Israel enters Canaan?','Yes.','Joshua 3:17'],
['Was Solomon dedicates temple before Cyrus issues rebuilding proclamation?','Yes.','Ezra 1:1-4'],
['Was Pentecost before Paul visits Corinth?','Yes.','Acts 18:1'],
['Was birth of Jesus before kingdom divides?',null,null],
['Was Paul arrives in Rome before birth of Isaac?',null,null]
];
export const STUDY_BENCHMARK=[
['comparison','Why did Satan incite David to take a census?','david-census','1 Chronicles 21:1'],
['comparison','How do Matthew and Luke differ in their genealogies?','jesus-genealogies','Matthew 1:16'],
['comparison','Has anyone seen God?','god-seen','John 1:18'],
['comparison','What is the deity of Christ?','divine-son','John 20:28'],
['comparison','How does Hebrews explain the new covenant?','new-covenant','Hebrews 8:8-13'],
['comparison','How does Abraham relate to the law?','abraham-law','Galatians 3:16-18'],
['comparison','How does sacrifice relate to forgiveness?','sacrifice-forgiveness','Leviticus 4:27-31'],
['comparison','Can someone die for another person’s sins?','individual-guilt','Deuteronomy 24:16'],
['comparison','Compare the empty tomb accounts','resurrection-accounts','John 20:1-10'],
['comparison','Is the Holy Spirit God?','holy-spirit-deity','Acts 5:3-4'],
['comparison','How does Passover chronology differ in John?','passover-chronology','John 18:28'],
['comparison','What does fulfill the law mean?','law-fulfill','Matthew 5:17-20'],
['conditional','What if a wicked person turns from sin?','turn-from-wickedness','Ezekiel 18:21-23'],
['conditional','What if we forgive others?','forgive-others','Matthew 6:14-15'],
['conditional','What if we abide in Jesus’ word?','abide-word','John 8:31-32'],
['conditional','What if we love Jesus?','love-commandments','John 14:15'],
['conditional','What if we seek the kingdom?','seek-kingdom','Matthew 6:31-34'],
['conditional','What if we sow to the Spirit?','sow-spirit','Galatians 6:7-9'],
['conditional','What if we resist the devil?','resist-devil','James 4:7'],
['conditional','What if we ask in Jesus’ name?','ask-name','John 14:13-14'],
['conditional','What if we confess sins?','confess-sins','1 John 1:9'],
['conditional','What if I lack wisdom?','ask-wisdom','James 1:5-6'],
['comparison','What is the exact date of the end of the world?',null,null],
['conditional','What if I buy a lottery ticket?',null,null]
];
BENCHMARK.push(...HISTORY_BENCHMARK,...D_REL);
STUDY_BENCHMARK.push(...D_STUDY);
export function runReasoningBenchmark(run=answerReasoning){
 const results=BENCHMARK.map(([question,expected,reference])=>{const answer=run(question)?.[0];const supported=Boolean(answer?.facts?.length);const pass=expected===null?!supported:supported&&answer.text.toLowerCase().includes(expected.toLowerCase())&&answer.facts.some(f=>[f.reference,...(f.extraReferences||[])].includes(reference));return {question,pass,expected:expected===null?'No supported conclusion':expected,reference,actual:answer?.text||'No matched rule'};});
 for(const [kind,question,expected,reference] of STUDY_BENCHMARK){const a=(kind==='comparison'?matchComparison:matchConditional)(question);const refs=a?.refs||a?.parts?.flatMap(p=>p.refs)||[];results.push({question,pass:expected===null?!a:a?.id===expected&&refs.includes(reference),expected:expected||'No matched study',reference,actual:a?.id||'No matched study'});}
 for(const [question,kind,expected,reference] of D_CATALOG){const a=routeCatalogStudy(question),r=a?.row,actual=r?.claim||r?.name||r?.topic||null;const refs=r?[...(r.challenge||[]),...(r.context||[]),...(r.ar||[]),...(r.br||[])]:[];results.push({question,pass:(a?.kind||null)===kind&&actual===expected&&(!reference||refs.includes(reference)),expected:expected||'No matched record',reference,actual:actual||'No matched record'});}
 return {passed:results.filter(r=>r.pass).length,total:results.length,results,kind:'authored relationship, study-routing and catalog-routing questions; not full conversational or Bible-pack validation'};
}
