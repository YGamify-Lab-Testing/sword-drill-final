import fs from 'node:fs';
import assert from 'node:assert/strict';
const sourceUrl=source=>'data:text/javascript;base64,'+Buffer.from(source).toString('base64');
const importSource=async path=>import(sourceUrl(fs.readFileSync(path)));
const registrySource=fs.readFileSync('src/services/academyCourseInfo.js','utf8').replace(
 /^import (\w+) from '\.\.\/data\/courses\/([^']+)';/gm,
 (_,name,file)=>"import "+name+" from '"+sourceUrl(fs.readFileSync('src/data/courses/'+file+'.js'))+"';"
);
const {ACADEMY_COURSE_INFO,ASSOCIATE_GROUPS,DIPLOMA_GROUPS,academyCatalogEntry}=await import(sourceUrl(registrySource));
const {default:course}=await importSource('src/data/courses/whyChrist.js');
const {buildFinalExamFromCourse}=await importSource('src/services/finalExamBuilder.js');
const {getCourseBibliography}=await importSource('src/data/courseBibliography.js');
let checks=0;
const check=(condition,msg)=>{assert.ok(condition,msg);checks++};
check(course.title==='Why Christ?','exact title');
check(course.units.length===20,'unit count');
check(new Set(course.units.map(u=>u.id)).size===20,'unique IDs');
check(course.quizPassPercentage===80&&course.examPassPercentage===80,'pass marks');
const questions=course.units.flatMap(u=>u.quiz);
for(const [i,u] of course.units.entries()){
 check(u.id===String(i+1).padStart(2,'0'),'ordered id');
 check(u.content.length>=5&&u.content.every(s=>s.heading&&s.text.length>=50),'substantive sections');
 check(u.learningObjectives.length>=2&&u.keyTerms.length>=3&&u.caseStudy.length>=30,'objectives terms exercise');
 check(u.quiz.length===5,'unit quiz count');
}
check(questions.length===100&&course.finalExam.length===25,'assessment counts');
const all=[...questions,...course.finalExam];
check(new Set(all.map(q=>q.question)).size===125,'unique prompts');
for(const q of all){
 check(q.options.length===4&&new Set(q.options).size===4&&Number.isInteger(q.correct)&&q.options[q.correct]&&q.explanation.length>20,'valid authored assessment');
}
const originals=new Map(all.map(q=>[q.question,q.options[q.correct]]));
for(let i=0;i<5;i++){
 const f=buildFinalExamFromCourse(course);
 check(f.length===125&&new Set(f.map(q=>q.question)).size===125,'final coverage');
 check(f.every(q=>q.options[q.correct]===originals.get(q.question)),'shuffled answers preserved');
}
const diaspora=course.units[10].content.map(x=>x.text).join(' ');
check(/Romans 8:3-4/.test(diaspora)&&/Galatians 3:21-22/.test(diaspora)&&/Deuteronomy 30:6/.test(diaspora)&&/not necessarily culpable/.test(diaspora),'diaspora distinction');
check(getCourseBibliography(course).primary.some(s=>s.includes('Mishnah Yoma')),'course bibliography');
const app=fs.readFileSync('src/App.js','utf8');
const workspace=fs.readFileSync('src/services/academyWorkspace.js','utf8');
const view=fs.readFileSync('src/components/AcademyWorkspace.jsx','utf8');
check(app.includes("if(courseId==='why-christ-course'){setCurrentView(courseId)")&&app.includes("currentView === 'why-christ-course'")&&app.includes('CourseComponent={WhyChristCourse}'),'free route and render');
check(workspace.includes("DIPLOMA_ELECTIVES=[entry('why-christ','whyChrist'")&&workspace.includes('diploma.every(c=>c.passed)')&&!workspace.match(/DIPLOMA_CORE=\[[^\]]*why-christ/),'elective not mandatory');
const openElectives=DIPLOMA_GROUPS.find(group=>group.title==='Open electives');
check(openElectives?.ids.includes('why-christ-course'),'Why Christ appears in diploma open electives');
check(DIPLOMA_GROUPS[0]===openElectives,'free elective appears at the top of the diploma menu');
check(DIPLOMA_GROUPS.filter(group=>group!==openElectives).every(group=>!group.ids.includes('why-christ-course')),'Why Christ not in required diploma groups');
check(ASSOCIATE_GROUPS.every(group=>!group.ids.includes('why-christ-course')),'Why Christ not in Associate groups');
const entry=academyCatalogEntry('why-christ-course');
check(entry?.name===course.title&&entry.key==='whyChristProgress'&&entry.credits===0,'workspace entry matches course and progress');
check(ACADEMY_COURSE_INFO[entry.route].format===course.units.length+' Units + Final Exam','catalog format matches course');
check(view.includes('courseGroups(DIPLOMA_GROUPS)')&&view.includes('group.ids.map(route=>row(courseRecord(academyCatalogEntry(route),userData)))'),'workspace renders shared diploma groups');
check(app.includes('DIPLOMA_GROUPS.map(group => (')&&app.includes("courseId === 'why-christ-course'"),'menu uses shared groups and free access');
const allRoutes=[...ASSOCIATE_GROUPS,...DIPLOMA_GROUPS].flatMap(group=>group.ids);
check(new Set(allRoutes).size===allRoutes.length&&allRoutes.length===Object.keys(ACADEMY_COURSE_INFO).length,'all Academy routes appear once in shared groups');
for(const route of allRoutes){
 const item=academyCatalogEntry(route);
 check(item?.name&&item.key&&ACADEMY_COURSE_INFO[route].format,'valid Academy route '+route);
}
check(fs.readFileSync('src/components/WhyChristCourse.jsx','utf8').includes('progressKey="whyChristProgress"'),'independent progress');
console.log('WHY_CHRIST_VERIFICATION '+JSON.stringify({checks,units:course.units.length,contentSections:course.units.reduce((n,u)=>n+u.content.length,0),keyTerms:course.units.reduce((n,u)=>n+u.keyTerms.length,0),unitQuizQuestions:questions.length,finalExam:125,authoredApplications:25,pass:80}));
