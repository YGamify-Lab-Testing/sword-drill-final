// Shared Academy presentation and navigation. Course content and progress IDs are unchanged.
import greekI from '../data/courses/greekI';
import greekII from '../data/courses/greekII';
import hebrewI from '../data/courses/hebrewI';
import hebrewII from '../data/courses/hebrewII';
import koineGreek from '../data/courses/koineGreek';
import ancientHebrew from '../data/courses/ancientHebrew';
import paleoHebrew from '../data/courses/paleoHebrew';
import aramaic from '../data/courses/aramaic';
import amharic from '../data/courses/amharic';
import biblicalHermeneutics from '../data/courses/biblicalHermeneutics';
import biblicalExegeticalMethods from '../data/courses/biblicalExegeticalMethods';
import oldTestamentSurvey from '../data/courses/oldTestamentSurvey';
import newTestamentSurvey from '../data/courses/newTestamentSurvey';
import biblicalArchaeology from '../data/courses/biblicalArchaeology';
import textualTransmission from '../data/courses/textualTransmission';
import mosaicLaw from '../data/courses/mosaicLaw';
import christology from '../data/courses/christology';
import pneumatology from '../data/courses/pneumatology';
import demonology from '../data/courses/demonology';
import biblicalEthics from '../data/courses/biblicalEthics';
import philosophyAssociate from '../data/courses/philosophyAssociate';
import argumentation from '../data/courses/argumentation';
import eschatology from '../data/courses/eschatology';
import capstone from '../data/courses/capstone';
import textualCriticism from '../data/courses/textualCriticism';
import biblicalCanon from '../data/courses/biblicalCanon';
import apologetics from '../data/courses/apologetics';
import worldReligions from '../data/courses/worldReligions';
import diplomaCapstone from '../data/courses/diplomaCapstone';
import whyChrist from '../data/courses/whyChrist';

const makeInfo = (data, spec) => ({
  ...spec,
  title: data?.title || spec.title,
  format: data?.units ? `${data.units.length} Units + Final Exam` : spec.format,
  units: data?.units?.map(unit => unit.title) || [],
  // Internal credits are only recorded for applicable Associate courses.
  creditLabel: spec.scope.startsWith('Shared') ? '3 internal Associate credits; shared course, no double counting' : spec.credits ? `${spec.credits} internal Associate credits${spec.scope.includes('elective') ? ' (elective; not required credits)' : ''}` : 'Not counted toward Associate required credits',
});
export const ACADEMY_COURSE_INFO = {
  'greek-i-course': makeInfo(greekI, {"scope":"Associate · Required language option","description":"Foundations of New Testament Koine Greek: alphabet, basic grammar, vocabulary and translation.","credits":3,"courseNumber":"GREK 101","prerequisites":"None; choose Greek I or Hebrew I for the Associate language requirement.","progressKey":"greekIProgress"}),
  'greek-ii-course': makeInfo(greekII, {"scope":"Associate · Language continuation elective","description":"Intermediate Greek grammar, including aorist, perfect, participles, infinitives and New Testament readings.","credits":3,"courseNumber":"GREK 102","prerequisites":"Pass Biblical Greek I.","progressKey":"greekIIProgress"}),
  'hebrew-i-course': makeInfo(hebrewI, {"scope":"Associate · Required language option","description":"Foundations of Biblical Hebrew: script, vowels, basic grammar and translation.","credits":3,"courseNumber":"HEBR 101","prerequisites":"None; choose Hebrew I or Greek I for the Associate language requirement.","progressKey":"hebrewIProgress"}),
  'hebrew-ii-course': makeInfo(hebrewII, {"scope":"Associate · Language continuation elective","description":"Intermediate Hebrew grammar: weak verbs, derived stems, syntax and narrative and poetry readings.","credits":3,"courseNumber":"HEBR 102","prerequisites":"Pass Biblical Hebrew I.","progressKey":"hebrewIIProgress"}),
  'greek-course': makeInfo(koineGreek, {"scope":"Optional language review","description":"Review Greek script, grammar, syntax, vocabulary and translation; separate from Greek I and II.","credits":0,"courseNumber":null,"prerequisites":"None; optional review.","progressKey":"koineGreekProgress"}),
  'hebrew-course': makeInfo(ancientHebrew, {"scope":"Optional language review","description":"Review Biblical Hebrew script, vowel pointing, morphology, syntax, poetry and translation; separate from Hebrew I and II.","credits":0,"courseNumber":null,"prerequisites":"None; optional review.","progressKey":"ancientHebrewProgress"}),
  'paleo-hebrew-course': makeInfo(paleoHebrew, {"scope":"Specialized language elective","description":"Ancient Hebrew script, letter forms, inscriptions, roots and transliteration.","credits":0,"courseNumber":null,"prerequisites":"None.","progressKey":"paleoHebrewProgress"}),
  'aramaic-course': makeInfo(aramaic, {"scope":"Specialized language elective","description":"Biblical Aramaic script, basic grammar and reading in Ezra and Daniel.","credits":0,"courseNumber":null,"prerequisites":"None; basic Hebrew is helpful.","progressKey":"aramaicProgress"}),
  'amharic-course': makeInfo(amharic, {"scope":"Specialized language elective","description":"Amharic fidel script, pronunciation, grammar, reading and translation.","credits":0,"courseNumber":null,"prerequisites":"None.","progressKey":"amharicProgress"}),
  'biblical-hermeneutics-course': makeInfo(biblicalHermeneutics, {"scope":"Associate · Required","description":"Scriptural interpretation through context, genre, grammar, word studies and application.","credits":3,"courseNumber":"BIB 101","prerequisites":"None; foundational Bible knowledge recommended.","progressKey":"biblicalHermeneuticsProgress"}),
  'biblical-exegetical-methods-course': makeInfo(biblicalExegeticalMethods, {"scope":"Associate · Required","description":"Step-by-step exegesis, text observation, historical context, grammatical analysis and responsible application.","credits":3,"courseNumber":"BIB 102","prerequisites":"None; foundational Bible knowledge recommended.","progressKey":"biblicalExegeticalMethodsProgress"}),
  'old-testament-survey-course': makeInfo(oldTestamentSurvey, {"scope":"Associate · Required","description":"Old Testament books, historical setting, literary structure and major theological themes.","credits":3,"courseNumber":"BIB 110","prerequisites":"None; foundational Bible knowledge recommended.","progressKey":"otSurveyProgress"}),
  'new-testament-survey-course': makeInfo(newTestamentSurvey, {"scope":"Associate · Required","description":"New Testament books, historical context, literary structure, themes and continuity with the Old Testament.","credits":3,"courseNumber":"BIB 120","prerequisites":"None; foundational Bible knowledge recommended.","progressKey":"ntSurveyProgress"}),
  'second-temple-judaism-course': makeInfo(null, {"scope":"Associate · Required","description":"Judaism from the Babylonian exile to AD 70: historical periods, temple worship, sects, Torah and messianic expectations.","credits":3,"courseNumber":"BIB 210","prerequisites":"None; biblical and historical knowledge recommended.","progressKey":"secondTempleJudaismProgress","format":"11 Units + Final Exam","title":"Second Temple Judaism"}),
  'biblical-archaeology-associate-course': makeInfo(biblicalArchaeology, {"scope":"Shared · Associate & Diploma required","description":"Archaeological methods, biblical sites, Dead Sea Scrolls, Jerusalem and responsible use of archaeological evidence.","credits":3,"courseNumber":"BIB 220","prerequisites":"None; Bible surveys recommended.","progressKey":"archaeologyProgress"}),
  'textual-transmission-course': makeInfo(textualTransmission, {"scope":"Associate · Required","description":"Manuscript transmission, early witnesses, textual variants, discoveries and responsible reliability analysis.","credits":3,"courseNumber":"BIB 230","prerequisites":"None; foundational Bible knowledge recommended.","progressKey":"textualTransmissionProgress"}),
  'mosaic-law-course': makeInfo(mosaicLaw, {"scope":"Associate · Required","description":"Sinai covenant, categories of law, sacrifices, holiness, justice and law in the Prophets and New Testament.","credits":3,"courseNumber":"BIB 240","prerequisites":"None; foundational Bible knowledge recommended.","progressKey":"mosaicLawProgress"}),
  'christology-course': makeInfo(christology, {"scope":"Associate · Required","description":"Jesus’ identity and mission, messianic expectation, incarnation, atonement, resurrection and reign.","credits":3,"courseNumber":"BIB 250","prerequisites":"None; foundational Bible knowledge recommended.","progressKey":"christologyProgress"}),
  'pneumatology-course': makeInfo(pneumatology, {"scope":"Associate · Required","description":"The Holy Spirit across Scripture, from creation and the Prophets through Jesus, Acts and the Epistles.","credits":3,"courseNumber":"BIB 260","prerequisites":"None; foundational Bible knowledge recommended.","progressKey":"pneumatologyProgress"}),
  'demonology-course': makeInfo(demonology, {"scope":"Associate · Required","description":"New Testament demonology, explicit passages, historical context and discernment safeguards.","credits":3,"courseNumber":"BIB 270","prerequisites":"None; foundational Bible knowledge recommended.","progressKey":"demonologyProgress"}),
  'biblical-ethics-course': makeInfo(biblicalEthics, {"scope":"Associate · Required","description":"Biblical moral reasoning, covenant, justice, mercy, Jesus and the Epistles, and community life.","credits":3,"courseNumber":"BIB 280","prerequisites":"None; foundational Bible knowledge recommended.","progressKey":"biblicalEthicsProgress"}),
  'philosophy-associate-course': makeInfo(philosophyAssociate, {"scope":"Associate · Required","description":"Faith and knowledge, metaphysics, ethics, arguments for God and biblical worldview.","credits":3,"courseNumber":"PHIL 290","prerequisites":"None; foundational Bible knowledge recommended.","progressKey":"philosophyAssociateProgress"}),
  'argumentation-course': makeInfo(argumentation, {"scope":"Associate · Required","description":"Logic, deductive and inductive reasoning, fallacies, biblical arguments and apologetics.","credits":3,"courseNumber":"PHIL 291","prerequisites":"None; foundational Bible knowledge recommended.","progressKey":"argumentationProgress"}),
  'eschatology-course': makeInfo(eschatology, {"scope":"Associate · Required","description":"Kingdom of God, death, return of Christ, resurrection, judgment, millennial views and prophetic interpretation.","credits":3,"courseNumber":"THEO 290","prerequisites":"None; foundational Bible knowledge recommended.","progressKey":"eschatologyProgress"}),
  'capstone-course': makeInfo(capstone, {"scope":"Associate · Required capstone","description":"Research question, method, source analysis, evidence-based argument, writing and presentation.","credits":3,"courseNumber":"BIB 299","prerequisites":"Pass the 15 required Associate core courses and either Greek I or Hebrew I.","progressKey":"capstoneProgress"}),
  'feast-days-course': makeInfo(null, {"scope":"Associate · Optional elective","description":"Sabbath, biblical feasts, appointed times, Sabbatical Year and Jubilee in their scriptural context.","credits":0,"courseNumber":"BIB 215","prerequisites":"None; biblical knowledge recommended.","progressKey":"feastDaysProgress","format":"10 Units + Final Exam","title":"Biblical Feast Days"}),
  'hermeneutics-course': makeInfo(null, {"scope":"Advanced Biblical Studies Diploma · Required","description":"Biblical interpretation across beginner, intermediate and advanced lessons and level exams.","credits":0,"courseNumber":null,"prerequisites":"No Associate prerequisite.","progressKey":"hermeneuticsProgress","format":"3 Levels + Level Exams","title":"Hermeneutics"}),
  'textual-criticism-course': makeInfo(textualCriticism, {"scope":"Advanced Biblical Studies Diploma · Required","description":"Manuscript evidence, textual variants, external evidence and responsible evaluation of readings.","credits":0,"courseNumber":null,"prerequisites":"No Associate prerequisite; Bible surveys recommended.","progressKey":"textualCriticismProgress"}),
  'biblical-canon-course': makeInfo(biblicalCanon, {"scope":"Advanced Biblical Studies Diploma · Required","description":"Recognition of Scripture, Hebrew Bible and New Testament canon, historical lists, Apocrypha and Deuterocanon.","credits":0,"courseNumber":null,"prerequisites":"No Associate prerequisite; Bible surveys recommended.","progressKey":"biblicalCanonProgress"}),
  'apologetics-course': makeInfo(apologetics, {"scope":"Advanced Biblical Studies Diploma · Required","description":"Historical evidence, textual reliability, resurrection claims, worldview, objections and ethical engagement.","credits":0,"courseNumber":null,"prerequisites":"No Associate prerequisite.","progressKey":"apologeticsProgress"}),
  'biblical-archaeology-course': makeInfo(biblicalArchaeology, {"scope":"Shared · Associate & Diploma required","description":"Archaeological methods, biblical sites, Dead Sea Scrolls, Jerusalem and responsible use of archaeological evidence.","credits":0,"courseNumber":null,"prerequisites":"None; Bible surveys recommended.","progressKey":"archaeologyProgress"}),
  'world-religions-course': makeInfo(worldReligions, {"scope":"Advanced Biblical Studies Diploma · Required","description":"Major religious systems, their origins and claims, and biblical evaluation.","credits":0,"courseNumber":null,"prerequisites":"No Associate prerequisite; textual criticism and prophecy study are recommended.","progressKey":"worldReligionsProgress"}),
  'church-history-course': makeInfo(null, {"scope":"Advanced Biblical Studies Diploma · Required","description":"Biblical culture, ancient customs and church history from the Old Testament through the early church period.","credits":0,"courseNumber":null,"prerequisites":"No Associate prerequisite.","progressKey":"churchHistoryProgress","format":"3 Levels + Level Exams","title":"Church History & Bible Culture"}),
  'kings-of-israel-course': makeInfo(null, {"scope":"Advanced Biblical Studies Diploma · Required","description":"Chronology of Israel and Judah, kings, events and prophetic ministries through three levels.","credits":0,"courseNumber":null,"prerequisites":"No Associate prerequisite.","progressKey":"kingsOfIsraelProgress","format":"3 Levels + Final Exam","title":"Kings of Israel"}),
  'diploma-capstone-course': makeInfo(diplomaCapstone, {"scope":"Advanced Biblical Studies Diploma · Required capstone","description":"Advanced research design, source analysis, synthesis, writing and defense.","credits":0,"courseNumber":null,"prerequisites":"Pass the eight required Diploma courses; no Associate prerequisite.","progressKey":"diplomaCapstoneProgress"}),
  'why-christ-course': makeInfo(whyChrist, {"scope":"Advanced Biblical Studies Diploma · Free elective","description":"Divine mercy, repentance, Torah, diaspora, covenant, Messiah, redemption, resurrection and evidence for the New Testament.","credits":0,"courseNumber":null,"prerequisites":"None; open to all learners.","progressKey":"whyChristProgress"}),
};
export const ASSOCIATE_GROUPS = [
  {
    "title": "Biblical Greek (Koine)",
    "ids": [
      "greek-i-course",
      "greek-ii-course"
    ]
  },
  {
    "title": "Biblical Hebrew",
    "ids": [
      "hebrew-i-course",
      "hebrew-ii-course"
    ]
  },
  {
    "title": "Optional surveys & review",
    "ids": [
      "greek-course",
      "hebrew-course"
    ]
  },
  {
    "title": "Specialized language electives",
    "ids": [
      "paleo-hebrew-course",
      "aramaic-course",
      "amharic-course"
    ]
  },
  {
    "title": "Required biblical studies",
    "ids": [
      "biblical-hermeneutics-course",
      "biblical-exegetical-methods-course",
      "old-testament-survey-course",
      "new-testament-survey-course",
      "second-temple-judaism-course",
      "biblical-archaeology-associate-course",
      "textual-transmission-course",
      "mosaic-law-course",
      "christology-course",
      "pneumatology-course",
      "demonology-course",
      "biblical-ethics-course",
      "philosophy-associate-course",
      "argumentation-course",
      "eschatology-course"
    ]
  },
  {
    "title": "Capstone",
    "ids": [
      "capstone-course"
    ]
  },
  {
    "title": "Optional electives",
    "ids": [
      "feast-days-course"
    ]
  }
];
export const DIPLOMA_GROUPS = [
  {
    "title": "Open electives",
    "ids": [
      "why-christ-course"
    ]
  },
  {
    "title": "Required biblical studies",
    "ids": [
      "hermeneutics-course",
      "textual-criticism-course",
      "biblical-canon-course",
      "apologetics-course",
      "biblical-archaeology-course",
      "world-religions-course"
    ]
  },
  {
    "title": "Required historical studies",
    "ids": [
      "church-history-course",
      "kings-of-israel-course"
    ]
  },
  {
    "title": "Capstone",
    "ids": [
      "diploma-capstone-course"
    ]
  }
];
export const getAcademyCourse = route => ACADEMY_COURSE_INFO[route];
export const getAcademyCourseByProgress = progressKey => Object.values(ACADEMY_COURSE_INFO).find(course => course.progressKey === progressKey);
export const academyCatalogEntry = route => {
  const info = getAcademyCourse(route);
  return info ? {route, key:info.progressKey, name:info.title, credits:info.credits} : null;
};
