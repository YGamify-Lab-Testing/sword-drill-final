import { ConversationState, QueryPlan } from "../../types";
import { normalize } from "../normalize";
import { parseReferences, looksLikeReference } from "../retrieval/references";
import { resolveContext } from "../context";
import { recognize } from "../intent";
export function planQuery(raw: string, state: ConversationState): QueryPlan {
  const normalized = normalize(raw),
    context = parseReferences(normalized).length ? {question:normalized} : resolveContext(normalized, state),
    refs = parseReferences(context.question);
  const classification = recognize(
    normalized,
    refs.length > 0,
    !!state.lastResolvedQuestion,
  );
  const query: QueryPlan = {
    raw,
    normalized,
    resolvedQuestion: context.question,
    intents: classification.intents,
    references: refs,
    topicIds: [],
    entityIds: [],
    excludeEvidenceIds: classification.intents.includes("MORE_EVIDENCE")
      ? state.previouslyShownEvidenceIds
      : [],
    confidence: context.clarification ? 0.3 : classification.confidence,
    translation: state.selectedTranslation,
    compareTranslations: [],
  };
  if (context.clarification) {
    query.clarification = context.clarification;
    query.failureReason = "MULTIPLE_POSSIBLE_TOPICS";
  }
  if (!refs.length && looksLikeReference(normalized)) {
    query.failureReason = "AMBIGUOUS_REFERENCE";
    query.clarification =
      "I could not validate that reference in this installed collection. Check the book, chapter, and verse, or choose the appropriate authorized collection.";
  }
  query.entityIds = [
    ...new Set(
      [
        ...normalized.matchAll(
          /\b(Moses|Paul|Jesus|Abraham|David|Peter|Judas|Nicodemus)\b/gi,
        ),
      ].map((m) => m[1][0].toUpperCase() + m[1].slice(1).toLowerCase()),
    ),
  ];
  query.compareTranslations = [
    ...new Set(
      normalized.toUpperCase().match(/\b(KJV|ASV|WEB|YLT|ESV|NIV|NLT)\b/g) ||
        [],
    ),
  ];
  return query;
}
