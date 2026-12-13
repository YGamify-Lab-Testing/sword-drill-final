// Deterministic interpretive safeguards, not a generative model or proof engine.
export type StudyRule = {id:string;pattern:string;qualification:string;example:string};
export const STUDY_RULES: readonly StudyRule[] = [
  {
    "id": "context-speaker",
    "pattern": "speaker|who (said|spoke)",
    "qualification": "Identify the speaker and audience from the surrounding passage; a quotation is not automatically the narrator’s own assertion.",
    "example": "Who said this?"
  },
  {
    "id": "context-audience",
    "pattern": "audience|addressed to|speaking to",
    "qualification": "Distinguish the original audience from a proposed application to later readers.",
    "example": "Who was this addressed to?"
  },
  {
    "id": "context-narrative",
    "pattern": "descriptive|prescriptive|every christian must",
    "qualification": "A narrated event does not by itself establish a universal command.",
    "example": "Is this descriptive or prescriptive?"
  },
  {
    "id": "context-parable",
    "pattern": "parable|allegory",
    "qualification": "Separate the story’s explicit explanation from proposed symbolism.",
    "example": "What is the parable teaching?"
  },
  {
    "id": "context-poetry",
    "pattern": "poetry|metaphor|figurative",
    "qualification": "Check genre and nearby parallel lines before deciding whether an expression is literal.",
    "example": "Is this a metaphor?"
  },
  {
    "id": "context-hyperbole",
    "pattern": "hyperbole|exaggeration",
    "qualification": "A proposed hyperbole needs support from the literary context, not merely an unusual expression.",
    "example": "Is this hyperbole?"
  },
  {
    "id": "logic-necessary",
    "pattern": "necessary condition|required for",
    "qualification": "Distinguish a necessary condition from a sufficient condition.",
    "example": "Is this a necessary condition?"
  },
  {
    "id": "logic-sufficient",
    "pattern": "sufficient condition|guarantees that",
    "qualification": "A sufficient condition cannot be inferred merely from a necessary one.",
    "example": "Is this a sufficient condition?"
  },
  {
    "id": "logic-converse",
    "pattern": "converse|reverse implication",
    "qualification": "A statement of the form if A then B does not automatically establish if B then A.",
    "example": "Does the converse follow?"
  },
  {
    "id": "logic-contradiction",
    "pattern": "contradict|inconsisten",
    "qualification": "Compare the same subject, time, respect and scope before calling two statements contradictory.",
    "example": "Do these passages contradict?"
  },
  {
    "id": "logic-universal",
    "pattern": "without exception|every single|all people",
    "qualification": "Check the domain of universal terms and any stated exceptions.",
    "example": "Does this apply without exception?"
  },
  {
    "id": "logic-silence",
    "pattern": "argument from silence|does not mention|never mentions",
    "qualification": "An omission alone does not establish that an event or practice never occurred.",
    "example": "Is this an argument from silence?"
  },
  {
    "id": "logic-possibility",
    "pattern": "could it mean|possible that|might mean",
    "qualification": "Distinguish a possible reading from one established by the evidence.",
    "example": "Could it mean something else?"
  },
  {
    "id": "logic-causation",
    "pattern": "caused by|cause of|because of",
    "qualification": "Sequence and association do not alone establish a causal relationship.",
    "example": "What was the cause of this?"
  },
  {
    "id": "lexical-root",
    "pattern": "root word|etymolog",
    "qualification": "A word’s origin does not determine its contextual meaning.",
    "example": "What is the etymology?"
  },
  {
    "id": "lexical-range",
    "pattern": "semantic range|all meanings",
    "qualification": "List attested senses separately; do not import every dictionary sense into one occurrence.",
    "example": "What is its semantic range?"
  },
  {
    "id": "lexical-tense",
    "pattern": "verb tense|aorist|perfect tense",
    "qualification": "Identify the actual form and construction before drawing conclusions about time or aspect.",
    "example": "What does the aorist imply?"
  },
  {
    "id": "lexical-article",
    "pattern": "definite article|anarthrous",
    "qualification": "Article usage depends on syntax and discourse; absence of an article alone does not determine indefiniteness.",
    "example": "What does the definite article mean?"
  },
  {
    "id": "lexical-number",
    "pattern": "plural form|singular form|grammatical number",
    "qualification": "Grammatical number is not on its own a complete semantic or theological argument.",
    "example": "Is this a plural form?"
  },
  {
    "id": "lexical-gender",
    "pattern": "grammatical gender|masculine noun|feminine noun",
    "qualification": "Grammatical gender is distinct from the sex or identity of a referent.",
    "example": "What is its grammatical gender?"
  },
  {
    "id": "lexical-strongs",
    "pattern": "strong.?s number|strong.?s concordance",
    "qualification": "A Strong’s identifier is a lookup key, not a verse-specific morphological analysis.",
    "example": "What is the Strong's number?"
  },
  {
    "id": "lexical-translation",
    "pattern": "literal translation|word.for.word",
    "qualification": "Distinguish glosses from a complete translation; syntax and idiom also affect meaning.",
    "example": "What is the literal translation?"
  },
  {
    "id": "text-variant",
    "pattern": "textual variant|manuscript variant",
    "qualification": "Identify actual readings and witnesses before explaining a textual variant.",
    "example": "Is there a textual variant?"
  },
  {
    "id": "text-omission",
    "pattern": "missing verse|added verse|omitted verse",
    "qualification": "Separate an edition’s numbering or editorial decision from evidence of manuscript omission or addition.",
    "example": "Is this a missing verse?"
  },
  {
    "id": "text-date",
    "pattern": "oldest manuscript|earliest manuscript",
    "qualification": "A manuscript’s date does not by itself establish which reading is earliest.",
    "example": "What is the oldest manuscript?"
  },
  {
    "id": "text-lxx",
    "pattern": "septuagint|\\blxx\\b",
    "qualification": "Compare named editions and corresponding verse numbering; translation differences are not automatically Hebrew variants.",
    "example": "How does the Septuagint compare?"
  },
  {
    "id": "text-mt",
    "pattern": "masoretic text|masoretic hebrew",
    "qualification": "Specify the Hebrew edition and compare the actual wording rather than assuming every Masoretic witness is identical.",
    "example": "What does the Masoretic text say?"
  },
  {
    "id": "text-canon",
    "pattern": "canon|deuterocanon|apocrypha",
    "qualification": "Distinguish the collections recognized by different communities from manuscript contents.",
    "example": "Is this in the canon?"
  },
  {
    "id": "history-dating",
    "pattern": "exact date|historical date|chronolog",
    "qualification": "Distinguish dates explicitly reported in sources from reconstructed chronologies.",
    "example": "What is the historical date?"
  },
  {
    "id": "history-artifact",
    "pattern": "archaeolog|inscription|artifact",
    "qualification": "An artifact can establish a limited historical claim; it does not automatically verify every detail of a biblical account.",
    "example": "What does archaeology show?"
  },
  {
    "id": "history-source",
    "pattern": "josephus|tacitus|pliny",
    "qualification": "Identify author, work, passage, date and transmission before using an external literary witness.",
    "example": "What does Josephus say?"
  },
  {
    "id": "history-geography",
    "pattern": "modern location|ancient location|modern day",
    "qualification": "Ancient place identification can be uncertain; distinguish textual locations from modern geographic proposals.",
    "example": "What is its modern location?"
  },
  {
    "id": "history-custom",
    "pattern": "ancient custom|cultural custom",
    "qualification": "A proposed cultural practice requires evidence appropriate to the place and period.",
    "example": "What was the ancient custom?"
  },
  {
    "id": "history-authorship",
    "pattern": "who wrote|authorship|author of",
    "qualification": "Distinguish self-identification, traditional attribution and scholarly reconstruction.",
    "example": "Who wrote this book?"
  },
  {
    "id": "theology-covenant",
    "pattern": "old covenant|new covenant",
    "qualification": "Identify the covenant, parties, stated obligations and passage context before asserting continuity or discontinuity.",
    "example": "How does the new covenant differ?"
  },
  {
    "id": "theology-prophecy",
    "pattern": "fulfilled prophecy|prophecy fulfilled",
    "qualification": "Separate explicit claims of fulfillment from proposed correspondences and typology.",
    "example": "Was this prophecy fulfilled?"
  },
  {
    "id": "theology-typology",
    "pattern": "typology|type of christ",
    "qualification": "Distinguish explicitly identified typology from a proposed thematic analogy.",
    "example": "Is this typology?"
  },
  {
    "id": "theology-doctrine",
    "pattern": "trinity|unitarian|modalism",
    "qualification": "Separate wording directly present in the passage from later doctrinal formulations and inferences.",
    "example": "Does this establish the Trinity?"
  },
  {
    "id": "theology-salvation",
    "pattern": "faith and works|faith or works",
    "qualification": "Compare each passage’s argument, audience and use of faith and works before drawing a synthesis.",
    "example": "Is salvation by faith or works?"
  },
  {
    "id": "theology-identity",
    "pattern": "same person|same being",
    "qualification": "Shared descriptions do not alone establish personal identity; examine how each passage identifies its referents.",
    "example": "Are these the same person?"
  }
];
const compiled=STUDY_RULES.map(rule=>({rule,matcher:new RegExp(rule.pattern,"i")}));
export function matchingStudyRules(question:string):StudyRule[]{return compiled.filter(({matcher})=>matcher.test(question)).map(({rule})=>rule);}
export function applyStudySafeguards(plan:{responseType:string;interpretiveQualifications:string[]},question:string):void {
  if(!["answer","comparison","search"].includes(plan.responseType))return;
  const existing=new Set(plan.interpretiveQualifications);
  for(const rule of matchingStudyRules(question).slice(0,2))if(!existing.has(rule.qualification)){plan.interpretiveQualifications.push(rule.qualification);existing.add(rule.qualification);}
}
