import { AnswerPlan, BibleRepository, Scripture } from "../../types";
export function validatePlan(
  plan: AnswerPlan,
  repositories: BibleRepository[],
): AnswerPlan {
  const evidence = plan.supportingEvidence.filter(
    (r) =>
      r.type !== "scripture" ||
      repositories.some((repo) => repo.validate(r as Scripture)),
  );
  const ids = new Set(evidence.map((r) => r.id));
  const primaryClaims = plan.primaryClaims.filter(
    (c) => c.sourceIds.length && c.sourceIds.every((id) => ids.has(id)),
  );
  return {
    ...plan,
    supportingEvidence: evidence,
    primaryClaims,
    reasoningSteps: plan.reasoningSteps?.filter(step=>step.sourceIds.length>0&&step.sourceIds.every(id=>ids.has(id))&&primaryClaims.some(c=>c.text===step.conclusion)),
    confidenceLevel: primaryClaims.some(c => c.supportStrength === "limited") ? "low" : primaryClaims.some(c => c.supportStrength === "editorial" || c.supportStrength === "deductive") ? "medium" : primaryClaims.length ? "high" : plan.confidenceLevel,
  };
}
export function fingerprint(plan: AnswerPlan): string {
  return (
    plan.primaryClaims.map((c) => c.text).join("|") +
    "|" +
    plan.supportingEvidence.map((r) => r.id).join("|")
  );
}
