import React from 'react';

// Keep the existing Academy route API, but study and unit quizzes never
// start an integrity session. Each formal exam owns its own AcademyExamGuard.
const CourseWithFocus = ({ CourseComponent, courseProps }) => (
  <CourseComponent {...courseProps} />
);

export default CourseWithFocus;
