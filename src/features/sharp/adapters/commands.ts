import { AppCommand, KnowledgeRecord } from "../types";
export const COMMANDS: AppCommand[] = [
  {
    id: "open-reader",
    label: "Open Bible reader",
    view: "bible-reader",
    requiresAuth: false,
  },
  {
    id: "open-settings",
    label: "Open settings",
    view: "settings",
    requiresAuth: false,
  },
  {
    id: "open-saved",
    label: "Open personal verse bank",
    view: "personal-verse-bank",
    requiresAuth: true,
  },
  {
    id: "open-quizzes",
    label: "Open quiz menu",
    view: "bonus-quizzes",
    requiresAuth: false,
  },
  {
    id: "open-greek",
    label: "Open Greek lexicon",
    view: "greek-lexicon",
    requiresAuth: false,
  },
  {
    id: "open-hebrew",
    label: "Open Hebrew lexicon",
    view: "hebrew-lexicon",
    requiresAuth: false,
  },
  {
    id: "open-plans",
    label: "Open Bible study plans",
    view: "bible-study-plans",
    requiresAuth: false,
  },
  {
    id: "open-tutorial",
    label: "Open Sword Drill help",
    view: "tutorial",
    requiresAuth: false,
  },
];
export function validateCommand(
  id: string,
  authenticated: boolean,
): AppCommand | null {
  const command = COMMANDS.find((c) => c.id === id);
  return command && (!command.requiresAuth || authenticated) ? command : null;
}
export const APP_RECORDS: KnowledgeRecord[] = [
  [
    "translation-settings",
    "Change Bible translations",
    "Open Settings to choose your Bible translation. The Bible reader has a parallel view for available editions. SHARP has its own explicit local translation selector; it will not silently use a different edition.",
    "translation translations change version settings parallel compare",
    "open-settings",
  ],
  [
    "saved-verses",
    "Find saved scriptures",
    "Open Personal Verse Bank to manage your saved scripture collection. Your account access and existing permissions still apply.",
    "saved verses scriptures favorites personal verse bank",
    "open-saved",
  ],
  [
    "quizzes",
    "Start a quiz",
    "Open the quiz menu to choose an available Bible quiz. SHARP can help study scripture, but does not change scores, reveal protected exam answers, or award points.",
    "quiz quizzes practice game start",
    "open-quizzes",
  ],
  [
    "greek",
    "Use Greek study tools",
    "Open Greek Lexicon to look up the existing Strong’s entries and available concordance information. A dictionary gloss alone does not establish a verse-specific meaning.",
    "greek language lexicon strongs study",
    "open-greek",
  ],
  [
    "hebrew",
    "Use Hebrew study tools",
    "Open Hebrew Lexicon for existing Strong’s entries. Morphology or verse alignment is only available where the corresponding app data exists.",
    "hebrew language lexicon strongs",
    "open-hebrew",
  ],
  [
    "reader",
    "Read a passage",
    "Open Bible Reader to read a chapter. SHARP citation buttons open the exact validated reference in that reader using the citation’s displayed translation.",
    "read bible reader chapter scripture",
    "open-reader",
  ],
  [
    "study-plans",
    "Use study plans",
    "Open Bible Study Plans to review the app’s available plans. Choose a plan in that screen; SHARP does not enroll you or change progress automatically.",
    "study guidance plans schedule learning",
    "open-plans",
  ],
  [
    "help",
    "Get Sword Drill help",
    "Open the existing tutorial for instructions on Sword Drill’s implemented features. SHARP only offers allowlisted navigation actions when you choose a button.",
    "sword drill help tutorial instructions features",
    "open-tutorial",
  ],
].map(([id, title, text, keywords, commandId]) => ({
  id: `app:${id}`,
  type: "app",
  title,
  text,
  keywords: keywords.split(" "),
  references: [],
  topicIds: [],
  entityIds: [],
  commandId,
  provenance: {
    sourceId: "sword-drill-app",
    sourceVersion: "2026-10-21",
    path: "src/App.js",
    license: "Application-owned content",
    reviewStatus: "reviewed",
  },
}));
