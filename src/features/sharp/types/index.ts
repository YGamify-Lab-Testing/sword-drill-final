export type Intent =
  | "VERSE_LOOKUP"
  | "VERSE_SEARCH"
  | "FACTUAL_QUESTION"
  | "PERSON_QUESTION"
  | "EVENT_QUESTION"
  | "TOPIC_EXPLANATION"
  | "VERSE_EXPLANATION"
  | "COMPARE_PASSAGES"
  | "COMPARE_TRANSLATIONS"
  | "CROSS_REFERENCE"
  | "PROPHECY_ANALYSIS"
  | "GREEK_HEBREW_LOOKUP"
  | "THEOLOGICAL_INTERPRETATION"
  | "SUMMARIZE"
  | "SIMPLIFY"
  | "EXPAND"
  | "REPHRASE"
  | "FOLLOW_UP"
  | "MORE_EVIDENCE"
  | "OPPOSING_INTERPRETATION"
  | "APP_HELP"
  | "APP_NAVIGATION"
  | "STUDY_GUIDANCE"
  | "QUIZ_HELP"
  | "GREETING"
  | "CLARIFICATION"
  | "UNKNOWN";
export type FailureReason =
  | "NO_RELEVANT_CONTENT"
  | "AMBIGUOUS_REFERENCE"
  | "MULTIPLE_POSSIBLE_TOPICS"
  | "UNAVAILABLE_TRANSLATION"
  | "MISSING_LEXICON_DATA"
  | "UNSUPPORTED_APP_ACTION"
  | "INSUFFICIENT_EVIDENCE"
  | "OUT_OF_SCOPE"
  | "SEARCH_ERROR";
export type Depth =
  | "BRIEF"
  | "STANDARD"
  | "DETAILED"
  | "BEGINNER"
  | "STUDY_MODE";
export type ClaimType =
  | "DIRECT_SCRIPTURE"
  | "TEXTUAL_SUMMARY"
  | "CROSS_REFERENCE"
  | "INTERPRETATION"
  | "LEXICAL_INFORMATION"
  | "HISTORICAL_CONTEXT"
  | "APP_FACT";
export interface Provenance {
  sourceId: string;
  sourceVersion: string;
  path: string;
  license: string;
  reviewStatus: "reviewed" | "source-transcription" | "editorial";
}
export interface KnowledgeRecord {
  id: string;
  type: "scripture" | "topic" | "lexicon" | "app" | "study";
  title: string;
  text: string;
  keywords: string[];
  references: string[];
  topicIds: string[];
  entityIds: string[];
  provenance: Provenance;
  translation?: string;
  interpretationLabel?: string;
  commandId?: string;
}
export interface Scripture extends KnowledgeRecord {
  type: "scripture";
  book: string;
  chapter: number;
  verse: number;
  reference: string;
  translation: string;
}
export interface ParsedReference {
  book: string;
  chapter: number;
  verse?: number;
  endChapter?: number;
  endVerse?: number;
  raw: string;
}
export interface Claim {
  text: string;
  sourceIds: string[];
  claimType: ClaimType;
  supportStrength: "explicit" | "editorial" | "limited" | "deductive";
  interpretationId?: string;
}
export interface GraphEdge {
  from: string;
  to: string;
  relation:
    | "related_to"
    | "cross_references"
    | "discussed_in"
    | "interpreted_as";
  provenance: Provenance;
  explicit: boolean;
}
export interface QueryPlan {
  raw: string;
  normalized: string;
  resolvedQuestion: string;
  intents: Intent[];
  references: ParsedReference[];
  topicIds: string[];
  entityIds: string[];
  excludeEvidenceIds: string[];
  confidence: number;
  clarification?: string;
  failureReason?: FailureReason;
  translation: string;
  compareTranslations: string[];
}
export interface ReasoningStep {
  rule: string;
  kind: string;
  conclusion: string;
  sourceIds: string[];
  premises: {text:string;reference:string;scope:string}[];
}
export interface AnswerPlan {
  reasoningSteps?: ReasoningStep[];
  responseType:
    | "answer"
    | "search"
    | "comparison"
    | "clarification"
    | "limitation"
    | "greeting";
  userIntent: Intent[];
  resolvedQuestion: string;
  primaryClaims: Claim[];
  supportingEvidence: KnowledgeRecord[];
  relatedEvidence: KnowledgeRecord[];
  interpretiveQualifications: string[];
  missingInformation: string[];
  confidenceLevel: "high" | "medium" | "low";
  preferredLength: Depth;
  priorContentToAvoid: string[];
  followUpSuggestions: string[];
  failureReason?: FailureReason;
  commandIds: string[];
}
export interface ChatResponse {
  id: string;
  text: string;
  plan: AnswerPlan;
  citations: Scripture[];
  suggestions: string[];
  diagnostics: {
    localOnly: true;
    elapsedMs: number;
    candidateCount: number;
    indexVersion: string;
  };
}
export interface ConversationState {
  sessionId: string;
  messages: { role: "user" | "assistant"; content: string }[];
  activeDomain: "bible" | "app";
  activeTopicIds: string[];
  activeEntityIds: string[];
  activeReferences: string[];
  lastUserIntent: Intent[];
  lastAnswerPlan?: AnswerPlan;
  lastEvidenceIds: string[];
  previouslyShownEvidenceIds: string[];
  pendingClarification?: string;
  selectedTranslation: string;
  explanationDepth: Depth;
  responseStyle: string;
  recentTemplateIds: string[];
  recentAnswerFingerprints: string[];
  lastResolvedQuestion: string;
}
export interface BibleRepository {
  translation: string;
  version: string;
  verses: Scripture[];
  get(reference: ParsedReference): Scripture[];
  validate(verse: Scripture): boolean;
}
export interface TopicRepository {
  all(): KnowledgeRecord[];
  find(query: string): KnowledgeRecord[];
}
export interface CrossReferenceRepository {
  traverse(ids: string[], depth?: number, limit?: number): KnowledgeRecord[];
}
export interface LexiconRepository {
  available: boolean;
  search(query: string): KnowledgeRecord[];
}
export interface StudyContentRepository {
  all(): KnowledgeRecord[];
  diagnostics(): string[];
}
export interface AppKnowledgeRepository {
  all(): KnowledgeRecord[];
  commands(): AppCommand[];
}
export interface ConversationRepository {
  create(translation: string): ConversationState;
  clear(): void;
}
export interface AppCommand {
  id: string;
  label: string;
  view: string;
  requiresAuth: boolean;
}
export interface SemanticRetriever {
  available: boolean;
  modelId: string | null;
  storageBytes: number;
  search(
    query: string,
    limit: number,
  ): Promise<{ id: string; score: number }[]>;
}
