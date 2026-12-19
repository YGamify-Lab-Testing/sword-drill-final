import {labReadiness} from './researchLab';
import {academyCatalogEntry, ASSOCIATE_GROUPS, DIPLOMA_GROUPS} from './academyCourseInfo';
import {advancedProfile} from './advancedAssessment';
import {assessmentProfile} from './biblicalAssessment';
import {knowledgeStats} from './biblicalKnowledgeMastery';
import {masteryStats as prophecyStats} from './prophecyMastery';
// Academy catalog derived from the existing course routes and published curriculum.
const entry=(route,key,name,credits=0)=>academyCatalogEntry(route+'-course') || {route:route+'-course',key:key+'Progress',name,credits};
export const LANGUAGE_CORE=[entry('greek-i','greekI','Biblical Greek I',3),entry('hebrew-i','hebrewI','Biblical Hebrew I',3)];
export const ASSOCIATE_CORE=[
 entry('biblical-hermeneutics','biblicalHermeneutics','Biblical Hermeneutics',3),entry('biblical-exegetical-methods','biblicalExegeticalMethods','Exegetical Methods',3),
 entry('old-testament-survey','otSurvey','Old Testament Survey',3),entry('new-testament-survey','ntSurvey','New Testament Survey',3),
 entry('second-temple-judaism','secondTempleJudaism','Second Temple Judaism',3),entry('biblical-archaeology-associate','archaeology','Biblical Archaeology',3),
 entry('textual-transmission','textualTransmission','Textual Transmission',3),entry('mosaic-law','mosaicLaw','Mosaic Law',3),entry('christology','christology','Christology',3),
 entry('pneumatology','pneumatology','Pneumatology',3),entry('demonology','demonology','Demonology',3),entry('biblical-ethics','biblicalEthics','Biblical Ethics',3),
 entry('philosophy-associate','philosophyAssociate','Biblical Philosophy',3),entry('argumentation','argumentation','Christian Argumentation',3),entry('eschatology','eschatology','Eschatology',3)];
export const ASSOCIATE_CAPSTONE=entry('capstone','capstone','Associate Capstone',3);
export const DIPLOMA_CORE=[entry('hermeneutics','hermeneutics','Advanced Hermeneutics'),entry('textual-criticism','textualCriticism','Textual Criticism'),entry('biblical-canon','biblicalCanon','Biblical Canon'),entry('apologetics','apologetics','Apologetics'),entry('biblical-archaeology','archaeology','Biblical Archaeology (shared course)'),entry('world-religions','worldReligions','World Religions'),entry('church-history','churchHistory','Church History'),entry('kings-of-israel','kingsOfIsrael','Kings of Israel')];
export const DIPLOMA_ELECTIVES=[entry('why-christ','whyChrist','Why Christ? (free diploma elective)')];
export const DIPLOMA_CAPSTONE=entry('diploma-capstone','diplomaCapstone','Diploma Capstone');
export const ELECTIVES=[entry('greek-ii','greekII','Biblical Greek II',3),entry('hebrew-ii','hebrewII','Biblical Hebrew II',3)];
export const ACADEMY_CATALOG=[...ASSOCIATE_GROUPS,...DIPLOMA_GROUPS].flatMap(group=>group.ids.map(academyCatalogEntry));
export function courseRecord(course,userData={}){
 const p=userData[course.key]||{};
 const scores=Array.isArray(p.examResults)?p.examResults:[];
 const score=Number.isFinite(p.bestExamPercent)?p.bestExamPercent:scores.length?Math.max(...scores.filter(Number.isFinite)):null;
 const levels=p.completedLessons||p;
 const legacyPass=['hermeneuticsProgress','churchHistoryProgress'].includes(course.key)&&['beginner','intermediate','advanced'].every(level=>Array.isArray(levels[level])&&levels[level].includes(level+'-exam'));
 return {...course,passed:p.examCompleted===true||legacyPass,score:Number.isFinite(score)?score:null,started:Boolean(p.examCompleted||p.completedLessons?.length||p.completedQuizzes?.length||p.completedModules?.length||Object.values(levels).some(v=>Array.isArray(v)&&v.length)),unlocked:course.route==='why-christ-course'||Boolean(userData.unlockables?.['course_'+course.route])};
}
export function academyStatus(data={}){
 const language=LANGUAGE_CORE.map(c=>courseRecord(c,data));
 const associate=ASSOCIATE_CORE.map(c=>courseRecord(c,data));
 const cap=courseRecord(ASSOCIATE_CAPSTONE,data);
 const diploma=DIPLOMA_CORE.map(c=>courseRecord(c,data));
 const dipCap=courseRecord(DIPLOMA_CAPSTONE,data);
 const associateCoursework=language.some(c=>c.passed)&&associate.every(c=>c.passed)&&cap.passed;
 const diplomaCoursework=diploma.every(c=>c.passed)&&dipCap.passed;
 const coreCredits=associate.filter(c=>c.passed).reduce((n,c)=>n+c.credits,0)+(language.some(c=>c.passed)?3:0)+(cap.passed?3:0);
 const scored=[...language,...associate,cap,...diploma.filter(c=>c.key!=='archaeologyProgress'),dipCap,...ELECTIVES.map(c=>courseRecord(c,data))].filter(c=>c.score!==null);
 return {language,associate,cap,diploma,dipCap,associateCoursework,diplomaCoursework,coreCredits,requiredCredits:ASSOCIATE_CORE.length*3+6,average:scored.length?Math.round(scored.reduce((n,c)=>n+c.score,0)/scored.length):null,scoredCount:scored.length};
}
export function admissionBlock(route,data={}){
 if(data.unlockables?.['course_'+route])return null; // Preserve previously purchased access.
 if(route==='greek-ii-course'&&!courseRecord(LANGUAGE_CORE[0],data).passed)return 'Pass Biblical Greek I first.';
 if(route==='hebrew-ii-course'&&!courseRecord(LANGUAGE_CORE[1],data).passed)return 'Pass Biblical Hebrew I first.';
 const s=academyStatus(data);
 if(route==='capstone-course'&&(!s.language.some(c=>c.passed)||!s.associate.every(c=>c.passed)))return 'Complete the required Associate courses and one language before the capstone.';
 if(route==='diploma-capstone-course'&&!s.diploma.every(c=>c.passed))return 'Pass the eight required Advanced Biblical Studies Diploma courses before the capstone.';
 // Diploma enrollment is independent of the Associate track.
 return null;
}
export const KNOWLEDGE_LINKS=[
 {id:'david',name:'David',kind:'Person',refs:['1 Samuel 16:13','2 Samuel 7:12-16','Psalm 23:1'],links:['covenant','jerusalem'],view:'biblical-bloodlines'},
 {id:'covenant',name:'Davidic Covenant',kind:'Doctrine',refs:['2 Samuel 7:12-16','Luke 1:32-33'],links:['david','messiah'],view:'bible-study-plans'},
 {id:'jerusalem',name:'Jerusalem',kind:'Place',refs:['2 Samuel 5:6-10','Acts 2:5'],links:['david','pentecost'],view:'bible-geoguesser'},
 {id:'messiah',name:'Messiah / Christ',kind:'Doctrine',refs:['Isaiah 9:6-7','John 1:1-14'],links:['covenant','logos'],view:'sharp-assistant'},
 {id:'logos',name:'Logos',kind:'Greek word',refs:['John 1:1','John 1:14'],links:['messiah','manuscripts'],view:'greek-lexicon'},
 {id:'pentecost',name:'Pentecost',kind:'Event',refs:['Leviticus 23:15-21','Acts 2:1-4'],links:['jerusalem','spirit'],view:'storyline-quiz'},
 {id:'spirit',name:'Holy Spirit',kind:'Doctrine',refs:['John 14:26','Acts 2:1-4'],links:['pentecost'],view:'sharp-assistant'},
 {id:'manuscripts',name:'Codex Sinaiticus',kind:'Manuscript',refs:['John 1:1'],links:['logos','septuagint'],view:'unlockable-sinaiticus'},
 {id:'septuagint',name:'Septuagint',kind:'Textual tradition',refs:['Isaiah 7:14','Matthew 1:23'],links:['manuscripts','messiah'],view:'unlockable-lxx'},
 {id:'abraham',name:'Abraham',kind:'Person',refs:['Genesis 12:1-3','Genesis 15:6'],links:['covenant','faith','hebron'],view:'biblical-bloodlines'},
 {id:'faith',name:'Faith',kind:'Doctrine',refs:['Genesis 15:6','Romans 4:3'],links:['abraham','messiah'],view:'sharp-assistant'},
 {id:'hebron',name:'Hebron',kind:'Place',refs:['Genesis 23:19','2 Samuel 2:1-4'],links:['abraham','david'],view:'bible-geoguesser'},
 {id:'moses',name:'Moses',kind:'Person',refs:['Exodus 3:1-15','Exodus 19:1-6'],links:['exodus','torah'],view:'biblical-bloodlines'},
 {id:'exodus',name:'Exodus',kind:'Event',refs:['Exodus 12:31-42','Exodus 14:21-31'],links:['moses','passover'],view:'storyline-quiz'},
 {id:'torah',name:'Torah',kind:'Hebrew word / textual collection',refs:['Deuteronomy 6:4-9','Psalm 1:2'],links:['moses','passover'],view:'hebrew-lexicon'},
 {id:'passover',name:'Passover',kind:'Event / feast',refs:['Exodus 12:1-14','Luke 22:7-20'],links:['exodus','torah','messiah'],view:'calendar'}
];
export function learningRecommendations(data={},now=Date.now(),languageMastery={}){
 const due=(data.personalMemoryVerses||[]).filter(v=>{const k=JSON.stringify([v.book,Number(v.chapter),Number(v.verse),v.translation]);const p=data.personalVerseReviews?.[k];return !p?.nextReviewAt||p.nextReviewAt<=now;}).length;
 const s=academyStatus(data);
 const out=[];
 if(due)out.push({title:due+' scriptures due for review',detail:'Spaced repetition',view:'personal-verse-bank'});
 if((data.personalStudyPassages||[]).some(p=>{const k=JSON.stringify([p.book,Number(p.chapter),Number(p.start),Number(p.end),p.translation]);const stages=data.personalPassageProgress?.[k]?.stages||{};return Array.from({length:Math.ceil(p.verses.length/4)},(_,i)=>i).some(i=>(stages[i]||0)<4)||stages[-1]!==4;}))out.push({title:'Continue passage mastery',detail:'Incomplete saved passage study',view:'personal-verse-bank'});
 const next=[...s.language.filter(c=>!s.language.some(x=>x.passed)),...s.associate,s.cap,...s.diploma,s.dipCap].find(c=>!c.passed&&!admissionBlock(c.route,data));
 if(next)out.push({title:next.name,detail:next.started?'Resume Academy coursework':'Next eligible Academy course',course:next.route});
 const routes={koineGreek:'greek-course',ancientHebrew:'hebrew-course',paleoHebrew:'paleo-hebrew-course',amharic:'amharic-course',aramaic:'aramaic-course',greekI:'greek-i-course',greekII:'greek-ii-course',hebrewI:'hebrew-i-course',hebrewII:'hebrew-ii-course'};
 const weak=Object.entries(languageMastery).flatMap(([course,skills])=>Object.entries(skills||{}).map(([skill,r])=>({course,skill,attempts:r.attempts||0,accuracy:(r.correct||0)/Math.max(1,r.attempts||0)}))).filter(r=>routes[r.course]&&r.attempts>=3&&r.accuracy<0.8&&!admissionBlock(routes[r.course],data)).sort((a,b)=>a.accuracy-b.accuracy)[0];
 if(weak)out.push({title:'Review '+weak.skill,detail:weak.course+' · '+Math.round(weak.accuracy*100)+'% recorded accuracy',course:routes[weak.course]});
 const savedIds=new Set([...(data.personalMemoryVerses||[]).map(v=>'verse:'+JSON.stringify([v.book,Number(v.chapter),Number(v.verse),v.translation])),...(data.personalStudyPassages||[]).flatMap(p=>{const id='passage:'+JSON.stringify([p.book,Number(p.chapter),Number(p.start),Number(p.end),p.translation]);return [id,...Array.from({length:Math.ceil((p.verses||[]).length/4)},(_,i)=>id+':chunk:'+i)];})]);
 const oral=Object.entries(data.personalRecitationProgress||{}).filter(([id])=>savedIds.has(id)).map(([id,modes])=>({id,record:modes?.master})).filter(r=>r.record?.attempts>=2&&Number.isFinite(r.record.last)&&r.record.last<85).sort((a,b)=>a.record.last-b.record.last)[0];
 if(oral)out.push({title:'Practice oral recitation',detail:'Recent Master-mode score: '+oral.record.last+'%',view:'personal-verse-bank'});
 const geo=(data.quizHistory||[]).filter(q=>q.type==='bible-geoguesser'&&Number.isFinite(q.score)&&q.score>=0&&q.score<=5000).sort((a,b)=>Number(b.timestamp||0)-Number(a.timestamp||0)).slice(0,5);
 if(geo.length>=2&&geo.reduce((n,q)=>n+q.score,0)/(geo.length*5000)<0.7)out.push({title:'Strengthen biblical geography',detail:'Recent expedition average: '+Math.round(100*geo.reduce((n,q)=>n+q.score,0)/(geo.length*5000))+'%',view:'bible-geoguesser'});
 const today=new Date(now);const todayKey=[today.getFullYear(),String(today.getMonth()+1).padStart(2,'0'),String(today.getDate()).padStart(2,'0')].join('-');
 const tasks=(data.personalWorkspaceItems||[]).filter(i=>i.type==='group'&&!i.done&&/^\d{4}-\d{2}-\d{2}$/.test(i.due||'')&&i.due<=todayKey);
 if(tasks.length)out.push({title:tasks.length+' study assignment'+(tasks.length===1?'':'s')+' due',detail:'Open your private study planner',workspaceTab:'groups'});
 const knowledge=knowledgeStats(data.personalKnowledgeProgress||{},now);
 if(knowledge.due)out.push({title:knowledge.attempts?'Review biblical knowledge':'Begin Biblical Knowledge Mastery',detail:knowledge.due+' studies due or not yet practiced',workspaceTab:'knowledge-mastery'});
 const research=(data.personalWorkspaceItems||[]).filter(p=>p.type==='research-lab'&&!labReadiness(p).ready);
 if(research.length)out.push({title:'Continue independent biblical research',detail:research.length+' research draft(s) with incomplete documentation',workspaceTab:'research-lab'});
 else if((data.personalKnowledgeProgress?.advancedAssessment?.latestFull))out.push({title:'Apply your knowledge in a research laboratory',detail:'Guided exegesis, textual analysis, theology and research writing',workspaceTab:'research-lab'});
 const advanced=advancedProfile(data.personalKnowledgeProgress?.advancedAssessment||{},now);
 if(!advanced.full)out.push({title:'Establish your advanced BKI v2',detail:'Balanced benchmark across eight disciplines',workspaceTab:'biblical-assessment'});
 else if(advanced.priority.length){const gap=advanced.priority[0];out.push({title:'Advanced study: '+gap.label,detail:gap.score===null?'Take an adaptive diagnostic':gap.due+' previously assessed concepts due for refresh',workspaceTab:'biblical-assessment'});}
 const assessment=assessmentProfile(data.personalKnowledgeProgress?.assessment||{},now);
 if(!assessment.full)out.push({title:'Establish your Biblical Knowledge Index',detail:assessment.coverage+'/8 domains assessed; take the comprehensive diagnostic',workspaceTab:'biblical-assessment'});
 else if(assessment.recommendations.length){const gap=assessment.recommendations[0];out.push({title:'Review '+gap.label,detail:gap.score===null?'Take a diagnostic':gap.stale?'Refresh your diagnostic':'Latest diagnostic '+gap.score+'%',workspaceTab:'biblical-assessment'});}
 const combinedExam=data.personalKnowledgeProgress?.exams?.comprehensive;
 if(knowledge.attempts>=3&&(!combinedExam?.attempts||combinedExam.last<80))out.push({title:'Comprehensive biblical practice exam',detail:combinedExam?.attempts?'Review cross-domain knowledge; last score '+combinedExam.last+'%':'Connect biblical knowledge and Christological prophecy',workspaceTab:'knowledge-integration'});
 const prophecy=prophecyStats(data.personalProphecyProgress||{},now);
 if(prophecy.due)out.push({title:prophecy.attempts?'Review Christological prophecies':'Begin Christological Prophecy Mastery',detail:prophecy.due+' studies due or not yet practiced',view:'prophecy-mastery'});
 if(!out.some(r=>r.view==='bible-geoguesser'))out.push({title:'Practice biblical geography',detail:'Explore locations and history',view:'bible-geoguesser'});
 out.push({title:'Study original-language vocabulary',detail:'Greek lexicon practice',view:'greek-lexicon'});
 return out;
}
