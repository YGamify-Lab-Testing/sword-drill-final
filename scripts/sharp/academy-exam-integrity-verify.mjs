import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = path => readFileSync(path, 'utf8');
const comp = name => read('src/components/' + name + '.jsx');
const policy = await import('data:text/javascript;base64,' + Buffer.from(read('src/services/academyExamIntegrity.js')).toString('base64'));
const { initialExamIntegrity, updateExamIntegrity, MAX_EXAM_FOCUS_BREAKS } = policy;

assert.equal(MAX_EXAM_FOCUS_BREAKS, 2);
let state = initialExamIntegrity();
for (let interruption = 1; interruption <= 3; interruption++) {
  state = updateExamIntegrity(state, false);
  assert.equal(state.breaks, interruption);
  assert.strictEqual(updateExamIntegrity(state, false), state, 'Duplicate loss must not count twice');
  assert.equal(state.blocked, interruption > MAX_EXAM_FOCUS_BREAKS);
  const resumed = updateExamIntegrity(state, true);
  assert.equal(resumed.focused, interruption <= MAX_EXAM_FOCUS_BREAKS);
  state = resumed;
}
assert.deepEqual(initialExamIntegrity(), { focused: true, breaks: 0, blocked: false });
const routes = [...new Set([...read('src/App.js').matchAll(/CourseComponent=\{(\w+)\}/g)].map(match => match[1]))];
assert.ok(routes.includes('WhyChristCourse') && routes.includes('DiplomaCapstoneCourse'));
for (const route of routes) {
  const implementation = comp(route);
  assert.ok(implementation.includes('ComprehensiveCourse') || implementation.includes('<AcademyExamGuard'), route + ' has no exam boundary');
}
const wrapper = comp('CourseWithFocus');
assert.ok(!/import (FocusCovenant|GuidedAccessInstructions|useFocusTracking)|lastFocusCovenantTime/.test(wrapper));
for (const course of ['ComprehensiveCourse', 'BiblicalFeastDaysCourse', 'SecondTempleJudaismCourse', 'KingsOfIsraelCourse']) {
  const data = comp(course);
  assert.match(data, /<AcademyExamGuard key=\{examAttempt\} completed=\{/);
  assert.match(data, /setExamAttempt\(attempt => attempt \+ 1\)/);
  assert.ok(data.includes('</AcademyExamGuard>'));
}
for (const course of ['Hermeneutics', 'ChurchHistory']) {
  assert.match(comp(course + 'Course'), /\.isExam \? \(\s*<AcademyExamGuard completed=\{examFinished\}/);
  assert.match(comp(course + 'Quiz'), /if \(isExam\) onExamFinished\?\.\(\)/);
  assert.match(comp(course + 'Quiz'), /showExplanation && !isExam && \(/);
}
assert.match(comp('AcademyExamGuard'), /if \(!accepted\) return/);
assert.match(comp('AcademyExamGuard'), /accepted && !completed && !integrity\.blocked/);
assert.match(comp('AcademyExamGuard'), /window\.removeEventListener\('blur'/);
console.log('Academy exam integrity verification passed (' + routes.length + ' course implementations).');
