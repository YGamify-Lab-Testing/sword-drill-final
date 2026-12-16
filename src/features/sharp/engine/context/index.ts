import { resolveFollowUp } from "./followUp";
import { resolveEntity, mentionedPeople } from "../reasoning";
import { ambiguousIdentity } from "../reasoning/ambiguity";
import { ConversationState, Depth } from "../../types";
export function createConversation(translation = "KJV"): ConversationState {
  return {
    sessionId: `sharp2-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    messages: [],
    activeDomain: "bible",
    activeTopicIds: [],
    activeEntityIds: [],
    activeReferences: [],
    lastUserIntent: [],
    lastEvidenceIds: [],
    previouslyShownEvidenceIds: [],
    selectedTranslation: translation,
    explanationDepth: "STANDARD",
    responseStyle: "direct",
    recentTemplateIds: [],
    recentAnswerFingerprints: [],
    lastResolvedQuestion: "",
  };
}
export function transformation(query: string): Depth | undefined {
  if (/shorter|summari[sz]e|brief|concise/i.test(query)) return "BRIEF";
  if (/simplif|easier|beginner|simple(r)? words/i.test(query))
    return "BEGINNER";
  if (/study mode|step.by.step/i.test(query)) return "STUDY_MODE";
  if (/expand|more detail|go deeper|longer/i.test(query)) return "DETAILED";
  return undefined;
}
export function resolveContext(
  query: string,
  state: ConversationState,
): { question: string; clarification?: string } {
  const follow=resolveFollowUp(query,state,resolveEntity,(name:string)=>mentionedPeople(name).includes(name));
  if(follow)return follow;
  const correction = /^(?:no[, ]+)?(?:i meant|rather|instead)[, ]+(.+)/i.exec(
    query,
  );
  if (correction) {
    const revised=correction[1];
    const ambiguity=ambiguousIdentity(revised);
    if(ambiguity)return {question:revised,clarification:ambiguity.message};
    const entity=resolveEntity(revised);
    return {question:entity&&mentionedPeople(entity).includes(entity)?`Who was ${entity}?`:revised};
  }
  const ambiguity=ambiguousIdentity(query);
  if(ambiguity)return {question:query,clarification:ambiguity.message};
  const explicitSubject =
    /\b(moses|paul|jesus|abraham|david|peter|judas|mary)\b/i.exec(query)?.[1];
  if (
    /\b(other john|which john)\b/i.test(query) || /^who (is|was) john\??$/i.test(query) ||
    /^john\??$/i.test(query)
  )
    return {
      question: query,
      clarification:
        "Do you mean John the Baptist, John the apostle, or the Gospel of John?",
    };
  if (/\b(he|him|his|she|her|their)\b/i.test(query) && !explicitSubject && /^(?:and |what about |who |where |what did |why did |did )/i.test(query)) {
    return {question:query,clarification:"Which person and relationship do you mean? Please name the person."};
  }
  const ordinal = /\b(first|second|third) one\b/i.exec(query);
  if (ordinal) {
    const i = ["first", "second", "third"].indexOf(ordinal[1].toLowerCase());
    const evidence =
      state.lastAnswerPlan?.supportingEvidence.filter(
        (r) => r.type === "scripture",
      ) || [];
    if (!evidence[i])
      return {
        question: query,
        clarification: "Which passage would you like me to explain?",
      };
    return { question: `Explain ${evidence[i].title}` };
  }
  if (
    /^(where else|show (me )?another|more evidence|another (verse|passage)|how does that connect|what (about|does) (it|that)|explain (it|that))/i.test(
      query,
    ) &&
    !explicitSubject
  ) {
    if (!state.lastResolvedQuestion)
      return {
        question: query,
        clarification: "Which passage or topic should we continue with?",
      };
    return { question: `${state.lastResolvedQuestion} ${query}` };
  }
  return { question: query };
}
