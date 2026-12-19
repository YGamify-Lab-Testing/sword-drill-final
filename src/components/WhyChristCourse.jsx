import React from 'react';
import ComprehensiveCourse from './ComprehensiveCourse';
import courseData from '../data/courses/whyChrist';

const WhyChristCourse = ({onComplete,onCancel,userId,userData,setUserData}) => (
  <ComprehensiveCourse courseData={courseData} progressKey="whyChristProgress"
    onCompleteCourseId="whyChrist" onComplete={onComplete} onCancel={onCancel}
    userId={userId} userData={userData} setUserData={setUserData}/>
);
export default WhyChristCourse;
