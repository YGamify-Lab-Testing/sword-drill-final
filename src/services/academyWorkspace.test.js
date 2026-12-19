import {academyStatus,admissionBlock,ASSOCIATE_CORE,LANGUAGE_CORE,ASSOCIATE_CAPSTONE,DIPLOMA_CORE,DIPLOMA_CAPSTONE,DIPLOMA_ELECTIVES,courseRecord,learningRecommendations,KNOWLEDGE_LINKS} from './academyWorkspace';
const passed=rows=>Object.fromEntries(rows.map(c=>[c.key,{examCompleted:true,bestExamPercent:90}]));
test('credits and prerequisites derive from real exam records, not purchase status',()=>{
 const d=passed([LANGUAGE_CORE[0],...ASSOCIATE_CORE,ASSOCIATE_CAPSTONE]);
 const s=academyStatus(d);
 expect(s.associateCoursework).toBe(true);
 expect(s.coreCredits).toBe(s.requiredCredits);
 expect(s.average).toBe(90);
 expect(admissionBlock('greek-ii-course',d)).toBeNull();
 expect(admissionBlock('hebrew-ii-course',d)).not.toBeNull();
 expect(admissionBlock('world-religions-course',{})).toBeNull();
 expect(admissionBlock('world-religions-course',{unlockables:{'course_world-religions-course':true}})).toBeNull();
});
test('both languages do not double required credits, diploma has separate capstone',()=>{
 const d=passed([...LANGUAGE_CORE,...ASSOCIATE_CORE,ASSOCIATE_CAPSTONE,...DIPLOMA_CORE]);
 expect(academyStatus(d).coreCredits).toBe(academyStatus(d).requiredCredits);
 expect(academyStatus(d).diplomaCoursework).toBe(false);
 expect(academyStatus({...d,...passed([DIPLOMA_CAPSTONE])}).diplomaCoursework).toBe(true);
});
test('recommendations prioritize due review, graph links resolve',()=>{
 const verse={book:'John',chapter:1,verse:1,translation:'ESV'};
 expect(learningRecommendations({personalMemoryVerses:[verse]},100)[0].view).toBe('personal-verse-bank');
 expect(KNOWLEDGE_LINKS.every(n=>n.links.every(id=>KNOWLEDGE_LINKS.some(x=>x.id===id)))).toBe(true);
});

test('standalone diploma requires its own coursework, not the Associate track',()=>{
 expect(DIPLOMA_CORE).toHaveLength(8);
 for(const course of DIPLOMA_CORE) expect(admissionBlock(course.route,{})).toBeNull();
 expect(admissionBlock(DIPLOMA_CAPSTONE.route,{})).not.toBeNull();
 const diplomaOnly=passed(DIPLOMA_CORE);
 expect(admissionBlock(DIPLOMA_CAPSTONE.route,diplomaOnly)).toBeNull();
 expect(academyStatus(diplomaOnly).diplomaCoursework).toBe(false);
 const completed={...diplomaOnly,...passed([DIPLOMA_CAPSTONE])};
 expect(academyStatus(completed).diplomaCoursework).toBe(true);
 expect(academyStatus(completed).associateCoursework).toBe(false);
});
test('Why Christ is a free open elective, not a diploma completion requirement',()=>{
 const elective=DIPLOMA_ELECTIVES.find(c=>c.key==='whyChristProgress');
 expect(elective).toBeDefined();
 expect(courseRecord(elective,{}).unlocked).toBe(true);
 expect(admissionBlock(elective.route,{})).toBeNull();
 expect(academyStatus(passed([elective])).diplomaCoursework).toBe(false);
 expect(academyStatus(passed([...DIPLOMA_CORE,DIPLOMA_CAPSTONE])).diplomaCoursework).toBe(true);
});
