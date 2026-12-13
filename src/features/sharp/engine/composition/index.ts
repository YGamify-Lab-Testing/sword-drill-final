import { AnswerPlan, ConversationState } from "../../types";
export function compose(plan: AnswerPlan, state: ConversationState): string {
  if (plan.responseType === "greeting")
    return "I’m S.H.A.R.P. 3.0, the local biblical reasoning engine. Ask about a passage, a relationship, a Bible topic, or Sword Drill. I connect installed sources and explain supported conclusions.";
  if (
    plan.responseType === "clarification" ||
    plan.responseType === "limitation"
  )
    return plan.missingInformation.join("\n\n");
  const claims = plan.primaryClaims.map(
    (c) =>
      `${c.claimType === "INTERPRETATION" ? "Interpretation: " : c.claimType === "LEXICAL_INFORMATION" ? "Lexicon entry: " : ""}${c.text}`,
  );
  const scripture = plan.supportingEvidence.filter(
    (r) => r.type === "scripture",
  );
  const opening =
    plan.responseType === "comparison"
      ? "Read these passages side by side; differences in wording are preserved."
      : plan.responseType === "search"
        ? "These are local search matches. A related passage alone does not establish the premise of your question."
        : "";
  let body =
    claims.join("\n\n") ||
    opening ||
    "Here is the passage from the selected translation. The quotation is shown separately below.";
  if (plan.preferredLength === "BRIEF")
    body =
      claims.slice(0, plan.primaryClaims[0]?.supportStrength === "limited" ? 2 : 1).join(" ") || opening || "The matching scripture is quoted below.";
  if (plan.preferredLength === "BEGINNER")
    body = plan.primaryClaims.length
      ? `Read it in small steps:\n\n${claims.join("\n\n")}\n\nThe Bible words are quoted below. A summary helps you read them; it does not replace them.`
      : "Start with the words of the passage below. Read who is speaking, what is being said, and what comes before and after it. This keeps the explanation tied to the text.";
  if (plan.preferredLength === "DETAILED")
    body +=
      "\n\nRead the surrounding chapter as well. The selected passages are evidence to examine; editorial topic links are study suggestions, not proof of a doctrinal conclusion.";
  if (plan.preferredLength === "STUDY_MODE")
    body +=
      "\n\n1. Read each quoted passage.\n2. Identify the speaker and audience in its chapter.\n3. Compare repeated words and differences.\n4. Separate the quoted text from any interpretation.";
  if (plan.userIntent.includes("REPHRASE")) {
    const variant =
      state.recentTemplateIds.at(-1) === "rephrase-a"
        ? "rephrase-b"
        : "rephrase-a";
    body =
      variant === "rephrase-a"
        ? `Another way to organize the same evidence:\n\n${claims.slice().reverse().join("\n\n") || "Begin with the cited passage, then read the surrounding chapter. No new factual claims have been added."}`
        : `Keeping the same claims and citations:\n\n${claims.join("\n\n") || "Read the cited wording first, and use its chapter to examine the context."}`;
  }
  if (plan.responseType === "comparison" && scripture.length && !body.includes(opening))
    body = opening + "\n\n" + body;
  return [body, ...plan.interpretiveQualifications, ...plan.missingInformation]
    .filter(Boolean)
    .join("\n\n");
}
