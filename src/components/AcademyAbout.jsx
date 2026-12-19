import React, { useState } from 'react';
import {getAcademyCourse, ASSOCIATE_GROUPS, DIPLOMA_GROUPS} from '../services/academyCourseInfo';
import { GraduationCap, Award, Scroll, BookOpen, Trophy, Coins, Shield, CheckCircle, Star, ChevronRight, ArrowLeft, ChevronDown, ChevronUp } from 'lucide-react';

const AcademyAbout = ({ onBack }) => {
  const [catalogView, setCatalogView] = useState('main'); // 'main', 'associate', 'diploma'
  const [expandedCourse, setExpandedCourse] = useState(null);

  const toggleCourse = (key) => setExpandedCourse(prev => prev === key ? null : key);

  const courseCategories = (groups, color) => groups.map(group => ({
    title: group.title,
    icon: BookOpen,
    color,
    courses: group.ids.map(route => ({...getAcademyCourse(route), route}))
  }));
  const associateCourseCategories = courseCategories(ASSOCIATE_GROUPS, 'from-indigo-600 to-purple-600');
  const diplomaCourseCategories = courseCategories(DIPLOMA_GROUPS, 'from-amber-600 to-orange-600');

  const learningOutcomes = [
    {
      icon: BookOpen,
      title: 'Deep Biblical Knowledge',
      description: 'Gain comprehensive understanding of Scripture in its original languages and historical context'
    },
    {
      icon: Shield,
      title: 'Theological Foundation',
      description: 'Build a solid foundation in biblical interpretation, doctrine, and apologetics'
    },
    {
      icon: Star,
      title: 'Academic Excellence',
      description: 'Develop biblical interpretation and research skills through structured, progressively challenging coursework'
    },
    {
      icon: Award,
      title: 'Recognized Achievement',
      description: 'Work toward a virtual Certificate of Completion in Biblical Studies; instructor approval is required'
    }
  ];

  const associateRequirements = [
    'Complete Greek I OR Hebrew I (choose one - required)',
    'Complete all 15 listed Associate-level biblical studies core courses',
    'Complete the Associate Capstone and pass its final exam (70%); research paper approval is separate',
    'Maintain focus integrity throughout your studies',
    'Pass all course assessments'
  ];

  const diplomaRequirements = [
    'Open to all learners; no Associate prerequisite',
    'Complete six required biblical studies courses and two required historical studies courses',
    'Complete the Diploma Capstone after those eight courses and pass its final exam (70%)',
    'Instructor approval of research work is separate from in-app exam completion',
    'Why Christ? is a free elective; it is not required for Diploma completion'
  ];

  const crestLogo = `${process.env.PUBLIC_URL || ''}/imageedit_1_3946066529.png`;

  // Reusable course card with click-to-expand summary
  const CourseCard = ({ course, categoryIndex, courseIndex }) => {
    const key = `${categoryIndex}-${courseIndex}`;
    const isExpanded = expandedCourse === key;
    return (
      <div className="bg-slate-700/50 rounded-lg border border-slate-600 overflow-hidden">
        <button
          onClick={() => toggleCourse(key)}
          className="w-full text-left p-4 hover:bg-slate-600/40 transition-all"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1">
              {course.courseNumber && (
                <div className="text-xs font-mono text-amber-400 mb-1">{course.courseNumber}</div>
              )}
              <h4 className="font-bold text-slate-200">{course.title}</h4>
              <p className="text-xs text-slate-300 mt-1">{course.scope} · {course.format}</p>
              <p className="text-sm text-slate-400 mt-1">{course.description}</p>
            </div>
            <div className="flex flex-col items-end gap-1 shrink-0">
              {course.credits > 0 && (
                <span className="text-xs bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 px-2 py-1 rounded whitespace-nowrap">
                  {course.credits} internal credits
                </span>
              )}

              {isExpanded
                ? <ChevronUp size={16} className="text-slate-400 mt-1" />
                : <ChevronDown size={16} className="text-slate-400 mt-1" />
              }
            </div>
          </div>
        </button>
        {isExpanded && (
          <div className="px-4 pb-4 border-t border-slate-600/50 pt-3 space-y-2">
            <p className="text-sm text-slate-300"><strong>Prerequisites:</strong> {course.prerequisites}</p>
            <p className="text-sm text-slate-300"><strong>Credit:</strong> {course.creditLabel}</p>
            {course.units.length > 0 && <><p className="text-sm font-semibold text-slate-200">Course units</p><ol className="list-decimal pl-5 space-y-1 text-sm text-slate-300">{course.units.map((unit, index) => <li key={index}>{unit}</li>)}</ol></>}
          </div>
        )}
      </div>
    );
  };

  // Show Associate Level Catalog
  if (catalogView === 'associate') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-900/20 to-slate-900 text-slate-200 p-4 md:p-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl p-8 mb-8 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <button
                onClick={() => setCatalogView('main')}
                className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-all text-white"
              >
                <ArrowLeft size={20} />
                Back
              </button>
              <div className="bg-indigo-900/50 rounded-full p-3">
                <GraduationCap size={32} className="text-white" />
              </div>
            </div>
            <h1 className="text-4xl font-bold text-white text-center mb-2">Associate Track Courses</h1>
            <p className="text-center text-indigo-100 text-lg">
              Foundational Biblical Studies • Original Languages • Core Theology
            </p>
            <div className="mt-4 text-center">
              <span className="inline-block px-4 py-2 bg-emerald-600/30 border border-emerald-400/50 rounded-lg text-emerald-300 font-semibold">
                Total: 45 Credits
              </span>
            </div>
            <p className="text-center text-indigo-200 text-sm mt-3">Tap any course to read its full description</p>
          </div>

          {/* Course Categories */}
          <div className="space-y-6 mb-8">
            {associateCourseCategories.map((category, index) => (
              <div key={index} className="bg-slate-800/50 rounded-xl p-6 border border-slate-700">
                <div className={`inline-flex items-center gap-3 bg-gradient-to-r ${category.color} rounded-lg px-4 py-2 mb-4`}>
                  <category.icon size={24} className="text-white" />
                  <h3 className="text-xl font-bold text-white">{category.title}</h3>
                </div>
                <div className="grid md:grid-cols-2 gap-4 mt-4">
                  {category.courses.map((course, courseIndex) => (
                    <CourseCard key={courseIndex} course={course} categoryIndex={index} courseIndex={courseIndex} />
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Associate Requirements */}
          <div className="bg-gradient-to-br from-indigo-900/50 to-purple-900/50 rounded-xl p-6 md:p-8 border-2 border-indigo-500/50 mb-8">
            <h2 className="text-3xl font-bold text-indigo-300 mb-6 flex items-center gap-3">
              <Award size={32} />
              Track Completion Requirements
            </h2>
            <div className="space-y-3">
              {associateRequirements.map((requirement, index) => (
                <div key={index} className="flex items-start gap-3">
                  <CheckCircle size={20} className="text-indigo-400 mt-0.5 flex-shrink-0" />
                  <p className="text-slate-200">{requirement}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Show Diploma Level Catalog
  if (catalogView === 'diploma') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-amber-900/20 to-slate-900 text-slate-200 p-4 md:p-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="bg-gradient-to-r from-amber-600 to-orange-600 rounded-xl p-8 mb-8 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <button
                onClick={() => setCatalogView('main')}
                className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-all text-white"
              >
                <ArrowLeft size={20} />
                Back
              </button>
              <div className="bg-amber-900/50 rounded-full p-3">
                <Award size={32} className="text-white" />
              </div>
            </div>
            <h1 className="text-4xl font-bold text-white text-center mb-2">Advanced Biblical Studies Diploma</h1>
            <p className="text-center text-amber-100 text-lg">
              Focused advanced theological and historical study with a smaller curriculum than the Associate Track
            </p>
            <div className="mt-4 text-center">
              <span className="inline-block px-4 py-2 bg-amber-600/30 border border-amber-400/50 rounded-lg text-amber-300 font-semibold">
                Standalone program · No Associate prerequisite
              </span>
            </div>
            <p className="text-center text-amber-200 text-sm mt-3">Tap any course to read its full description</p>
          </div>

          {/* Course Categories */}
          <div className="space-y-6 mb-8">
            {diplomaCourseCategories.map((category, index) => (
              <div key={index} className="bg-slate-800/50 rounded-xl p-6 border border-slate-700">
                <div className={`inline-flex items-center gap-3 bg-gradient-to-r ${category.color} rounded-lg px-4 py-2 mb-4`}>
                  <category.icon size={24} className="text-white" />
                  <h3 className="text-xl font-bold text-white">{category.title}</h3>
                </div>
                <div className="grid md:grid-cols-2 gap-4 mt-4">
                  {category.courses.map((course, courseIndex) => (
                    <CourseCard
                      key={courseIndex}
                      course={course}
                      categoryIndex={index + 100}
                      courseIndex={courseIndex}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Diploma Requirements */}
          <div className="bg-gradient-to-br from-amber-900/50 to-orange-900/50 rounded-xl p-6 md:p-8 border-2 border-amber-500/50 mb-8">
            <h2 className="text-3xl font-bold text-amber-300 mb-6 flex items-center gap-3">
              <Award size={32} />
              Track Completion Requirements
            </h2>
            <div className="space-y-3">
              {diplomaRequirements.map((requirement, index) => (
                <div key={index} className="flex items-start gap-3">
                  <CheckCircle size={20} className="text-amber-400 mt-0.5 flex-shrink-0" />
                  <p className="text-slate-200">{requirement}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Main landing page
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-slate-200 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-amber-600 to-orange-600 rounded-xl p-8 mb-8 shadow-2xl">
          <div className="flex items-center justify-center mb-4">
            <img
              src={crestLogo}
              alt="Sword Drill Academy crest"
              className="w-32 h-32 md:w-40 md:h-40 object-contain drop-shadow-lg"
            />
          </div>
          <p className="text-center text-amber-100 text-lg max-w-3xl mx-auto">
            A comprehensive Biblical studies program designed to equip you with deep knowledge of Scripture,
            original languages, theology, and church history.
          </p>
          <p className="text-center text-amber-100 text-sm mt-3 max-w-3xl mx-auto">
            Two independent, non-accredited learning programs: the broader Associate Track and the more focused Advanced Biblical Studies Diploma. Internal credits and certificates are not accredited qualifications or transferable academic credits.
          </p>
        </div>

        {/* What You'll Learn */}
        <div className="bg-slate-800/50 rounded-xl p-6 md:p-8 mb-8 border border-slate-700">
          <h2 className="text-3xl font-bold text-amber-400 mb-6 flex items-center gap-3">
            <Star size={32} />
            What You'll Learn
          </h2>
          <div className="grid md:grid-cols-2 gap-6">
            {learningOutcomes.map((outcome, index) => (
              <div key={index} className="bg-slate-700/50 rounded-lg p-6 border border-slate-600">
                <div className="flex items-start gap-4">
                  <div className="bg-gradient-to-br from-amber-600 to-orange-600 rounded-lg p-3">
                    <outcome.icon size={24} className="text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-lg text-slate-200 mb-2">{outcome.title}</h3>
                    <p className="text-slate-400 text-sm">{outcome.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Course Catalog Navigation */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-amber-400 mb-6 flex items-center gap-3">
            <BookOpen size={32} />
            Course Catalog
          </h2>
          <div className="grid md:grid-cols-2 gap-6">
            {/* Associate Level Button */}
            <button
              onClick={() => setCatalogView('associate')}
              className="group bg-gradient-to-br from-indigo-900/50 to-purple-900/50 hover:from-indigo-900/70 hover:to-purple-900/70 rounded-xl p-8 border-2 border-indigo-500/50 hover:border-indigo-400 transition-all shadow-xl"
            >
              <div className="flex flex-col items-center text-center gap-4">
                <div className="bg-gradient-to-br from-indigo-600 to-purple-600 rounded-full p-6">
                  <GraduationCap size={48} className="text-white" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-indigo-300 mb-2">Associate Track</h3>
                  <p className="text-slate-400 text-sm mb-4">
                    Comprehensive program: 17 required courses, including one biblical language, theology and research
                  </p>
                  <div className="inline-flex items-center gap-2 text-indigo-400 group-hover:text-indigo-300 transition-colors">
                    <span className="font-semibold">View Courses</span>
                    <ChevronRight size={20} />
                  </div>
                </div>
              </div>
            </button>

            {/* Diploma Level Button */}
            <button
              onClick={() => setCatalogView('diploma')}
              className="group bg-gradient-to-br from-amber-900/50 to-orange-900/50 hover:from-amber-900/70 hover:to-orange-900/70 rounded-xl p-8 border-2 border-amber-500/50 hover:border-amber-400 transition-all shadow-xl"
            >
              <div className="flex flex-col items-center text-center gap-4">
                <div className="bg-gradient-to-br from-amber-600 to-orange-600 rounded-full p-6">
                  <Award size={48} className="text-white" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-amber-300 mb-2">Advanced Biblical Studies Diploma</h3>
                  <p className="text-slate-400 text-sm mb-4">
                    Standalone, specialized program: 9 required courses, including a capstone. Less extensive than the Associate Track; no prerequisite.
                  </p>
                  <div className="inline-flex items-center gap-2 text-amber-400 group-hover:text-amber-300 transition-colors">
                    <span className="font-semibold">View Courses</span>
                    <ChevronRight size={20} />
                  </div>
                </div>
              </div>
            </button>
          </div>
        </div>

        {/* Track Completion Requirements */}
        <div className="space-y-6 mb-8">
          {/* Associate Level Requirements */}
          <div className="bg-gradient-to-br from-indigo-900/50 to-purple-900/50 rounded-xl p-6 md:p-8 border-2 border-indigo-500/50">
            <h2 className="text-3xl font-bold text-indigo-300 mb-6 flex items-center gap-3">
              <Award size={32} />
              Associate Track Completion Requirements
            </h2>
            <div className="space-y-3">
              {associateRequirements.map((requirement, index) => (
                <div key={index} className="flex items-start gap-3">
                  <CheckCircle size={20} className="text-indigo-400 mt-0.5 flex-shrink-0" />
                  <p className="text-slate-200">{requirement}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Diploma Level Requirements */}
          <div className="bg-gradient-to-br from-amber-900/50 to-orange-900/50 rounded-xl p-6 md:p-8 border-2 border-amber-500/50">
            <h2 className="text-3xl font-bold text-amber-300 mb-6 flex items-center gap-3">
              <Award size={32} />
              Diploma Completion Requirements
            </h2>
            <div className="space-y-3">
              {diplomaRequirements.map((requirement, index) => (
                <div key={index} className="flex items-start gap-3">
                  <CheckCircle size={20} className="text-amber-400 mt-0.5 flex-shrink-0" />
                  <p className="text-slate-200">{requirement}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Graduation Rewards */}
        <div className="bg-gradient-to-br from-amber-900/50 to-yellow-900/50 rounded-xl p-6 md:p-8 mb-8 border-2 border-amber-500/50 shadow-xl">
          <h2 className="text-3xl font-bold text-amber-300 mb-6 flex items-center gap-3">
            <Trophy size={32} className="text-amber-400" />
            Graduation Rewards
          </h2>

          <div className="space-y-6">
            {/* Certificate */}
            <div className="bg-slate-800/50 rounded-lg p-4 md:p-6 border-2 border-amber-500/30">
              <div className="flex flex-col md:flex-row items-start gap-4">
                <div className="bg-gradient-to-br from-amber-600 to-orange-600 rounded-lg p-3 md:p-4 mx-auto md:mx-0">
                  <Scroll size={28} className="text-white md:w-8 md:h-8" />
                </div>
                <div className="flex-1 w-full">
                  <h3 className="text-xl md:text-2xl font-bold text-amber-400 mb-2">
                    Certificate of Completion
                  </h3>
                  <p className="text-slate-300 mb-3 text-sm md:text-base">
                    Receive a beautifully designed virtual certificate recognizing your achievement in completing
                    the Sword Drill Academy Biblical Studies program. This certificate demonstrates your commitment
                    to excellence in biblical scholarship and theological education.
                  </p>
                  <div className="bg-amber-600/20 border border-amber-500/30 rounded-lg p-3 inline-block">
                    <p className="text-amber-300 text-xs md:text-sm font-semibold">
                      🎓 Certificate in Biblical Studies
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Points Reward */}
            <div className="bg-slate-800/50 rounded-lg p-4 md:p-6 border-2 border-emerald-500/30">
              <div className="flex flex-col md:flex-row items-start gap-4">
                <div className="bg-gradient-to-br from-emerald-600 to-teal-600 rounded-lg p-3 md:p-4 mx-auto md:mx-0">
                  <Coins size={28} className="text-white md:w-8 md:h-8" />
                </div>
                <div className="flex-1 w-full">
                  <h3 className="text-xl md:text-2xl font-bold text-emerald-400 mb-2">
                    Graduation Gift: 5,000 Points
                  </h3>
                  <p className="text-slate-300 mb-3 text-sm md:text-base">
                    Celebrate your graduation with a special one-time bonus of 5,000 points! Use these points
                    to unlock advanced features, purchase power-ups, or invest in your continued learning journey.
                  </p>
                  <div className="bg-emerald-600/20 border border-emerald-500/30 rounded-lg p-3 md:p-4 inline-block">
                    <p className="text-emerald-300 text-2xl md:text-3xl font-bold">
                      +5,000 💰
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Elite Status */}
            <div className="bg-slate-800/50 rounded-lg p-4 md:p-6 border-2 border-blue-500/30">
              <div className="flex flex-col md:flex-row items-start gap-4">
                <div className="bg-gradient-to-br from-blue-600 to-cyan-600 rounded-lg p-3 md:p-4 mx-auto md:mx-0">
                  <GraduationCap size={28} className="text-white md:w-8 md:h-8" />
                </div>
                <div className="flex-1 w-full">
                  <h3 className="text-xl md:text-2xl font-bold text-blue-400 mb-2">
                    Academy Graduate Status
                  </h3>
                  <p className="text-slate-300 text-sm md:text-base">
                    Join the elite ranks of Sword Drill Academy graduates. Your profile will display a special
                    graduation badge, and you'll unlock exclusive content and advanced study materials available
                    only to academy graduates.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Call to Action */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl p-8 text-center shadow-2xl mb-8">
          <h2 className="text-3xl font-bold text-white mb-4">Ready to Begin Your Journey?</h2>
          <p className="text-blue-100 mb-6 max-w-2xl mx-auto">
            Enroll in your first course today and take the first step toward mastering biblical languages,
            theology, and history. Your academic adventure awaits!
          </p>
          <button
            onClick={onBack}
            className="bg-white text-blue-600 font-bold px-8 py-4 rounded-lg hover:bg-blue-50 transition-all shadow-lg text-lg"
          >
            View Available Courses
          </button>
        </div>

        {/* Licenses & Credits */}
        <div className="bg-slate-800/50 rounded-xl p-6 md:p-8 mb-8 border border-slate-700">
          <h2 className="text-3xl font-bold text-emerald-300 mb-4 flex items-center gap-3">
            <Scroll size={28} />
            Licenses & Credits
          </h2>
          <div className="text-slate-300 text-sm leading-relaxed space-y-2">
            <p className="text-emerald-200 font-semibold">
              Amharic New Testament (Revised Amharic Bible in XML, 2003)
            </p>
            <p>Copyright (c) 2003 Bible Society of Ethiopia. All rights reserved.</p>
            <p>Non-commercial use only.</p>
            <p>Any non-commercial work MUST fully include this copyright statement in any and all copies.</p>
            <p>Used with kind permission of the Bible Society of Ethiopia (author of the revised amharic Bible).</p>
            <p>(c) 2026 New Christian Bible Study Corporation. All rights reserved. Printed from newchristianbiblestudy.org.</p>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center text-slate-400 text-sm mb-4">
          <p>Sword Drill Academy • Biblical Excellence Through Focused Study</p>
        </div>

      </div>
    </div>
  );
};

export default AcademyAbout;
