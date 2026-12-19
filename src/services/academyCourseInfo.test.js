import {ACADEMY_COURSE_INFO,ASSOCIATE_GROUPS,DIPLOMA_GROUPS,getAcademyCourse,getAcademyCourseByProgress,academyCatalogEntry} from './academyCourseInfo';
import {academyStatus,admissionBlock,ASSOCIATE_CORE,DIPLOMA_CORE,ACADEMY_CATALOG} from './academyWorkspace';
import whyChrist from '../data/courses/whyChrist';
import worldReligions from '../data/courses/worldReligions';
import greekI from '../data/courses/greekI';
test('all Academy surfaces use one complete, duplicate-free route registry',()=>{
 const routes=[...ASSOCIATE_GROUPS,...DIPLOMA_GROUPS].flatMap(g=>g.ids);
 expect(routes).toHaveLength(36);
 expect(new Set(routes).size).toBe(36);
 expect(Object.keys(ACADEMY_COURSE_INFO).sort()).toEqual([...routes].sort());
 expect(ACADEMY_CATALOG.map(c=>c.route)).toEqual(routes);
 for(const route of routes){
  const info=getAcademyCourse(route);
  expect(info.title).toBeTruthy();
  expect(info.scope).toBeTruthy();
  expect(info.format).toBeTruthy();
  expect(info.description).toBeTruthy();
  expect(info.prerequisites).toBeTruthy();
  expect(academyCatalogEntry(route).name).toBe(info.title);
  expect(getAcademyCourseByProgress(info.progressKey).title).toBe(info.title);
 }
});
test('titles and unit counts come from actual course data',()=>{
 for(const [route,data] of [['why-christ-course',whyChrist],['world-religions-course',worldReligions],['greek-i-course',greekI]]){
  const info=getAcademyCourse(route);
  expect(info.title).toBe(data.title);
  expect(info.format).toBe(data.units.length+' Units + Final Exam');
  expect(info.units).toEqual(data.units.map(u=>u.title));
 }
 expect(getAcademyCourse('why-christ-course').scope).toContain('Free elective');
});
test('metadata changes do not change program requirements or shared credit handling',()=>{
 expect(ASSOCIATE_CORE).toHaveLength(15);
 expect(DIPLOMA_CORE).toHaveLength(8);
 expect(academyStatus({}).requiredCredits).toBe(51);
 expect(DIPLOMA_CORE.every(c=>admissionBlock(c.route,{})===null)).toBe(true);
 expect(admissionBlock('greek-ii-course',{})).not.toBeNull();
 expect(admissionBlock('hebrew-ii-course',{})).not.toBeNull();
 expect(academyCatalogEntry('biblical-archaeology-course').key).toBe(academyCatalogEntry('biblical-archaeology-associate-course').key);
 expect(academyCatalogEntry('biblical-archaeology-course').credits).toBe(0);
 expect(academyCatalogEntry('biblical-archaeology-associate-course').credits).toBe(3);
});
