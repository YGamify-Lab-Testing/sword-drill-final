import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { makeBible } from "../../src/features/sharp/adapters/bible";
import { SharpEngine } from "../../src/features/sharp/engine";
import { makeLexicon } from "../../src/features/sharp/adapters/lexicon";
import { BENCHMARK_CASES } from "./benchmark-cases";
const beginning = performance.now();
const raw = JSON.parse(fs.readFileSync("public/bibles/kjv.json", "utf8"));
const bible = makeBible(raw, "KJV");
const indexStart = performance.now();
const engine = new SharpEngine(bible);
const indexMs = performance.now() - indexStart;
engine.translations.set(
  "WEB",
  makeBible(
    JSON.parse(fs.readFileSync("public/bibles/web.json", "utf8")),
    "WEB",
  ),
);
engine.lexicon = makeLexicon(
  require("../../src/data/strongs-master/strongs-master/greek/strongs-greek-dictionary"),
  require("../../src/data/strongs-master/strongs-master/hebrew/strongs-hebrew-dictionary"),
);
let citationCount = 0,
  validCitations = 0,
  goldCount = 0,
  goldHits = 0,
  intentCount = 0,
  intentHits = 0,
  abstentionCount = 0,
  abstentionHits = 0,
  supported = 0,
  claimCount = 0,
  sourceLinkedClaims = 0,
  followupCount = 0,
  followupHits = 0,
  goldOverlap = 0,
  returnedForGold = 0;
const elapsed: number[] = [],
  results: any[] = [];
const answers = new Set<string>();
let peakHeap = process.memoryUsage().heapUsed;
const previousFetch = globalThis.fetch;
globalThis.fetch = (() => {
  throw Error("External network calls are forbidden during benchmark.");
}) as any;
try {
  for (const item of BENCHMARK_CASES) {
    engine.reset();
    for (const prior of item.setup || []) engine.answer(prior);
    const start = performance.now();
    const response = engine.answer(item.question);
    const ms = performance.now() - start;
    elapsed.push(ms);
    answers.add(response.text);
    const top = response.citations.slice(0, 5).map((v) => v.reference),
      good = response.citations.filter((v) =>
        [...engine.translations.values()].some((repo) => repo.validate(v)),
      ).length;
    citationCount += response.citations.length;
    validCitations += good;
    const ids = new Set(response.plan.supportingEvidence.map((r) => r.id));
    claimCount += response.plan.primaryClaims.length;
    sourceLinkedClaims += response.plan.primaryClaims.filter(
      (c) => c.sourceIds.length && c.sourceIds.every((id) => ids.has(id)),
    ).length;
    const answerText = response.text.normalize('NFKC').toLowerCase();
    const answerTermsCorrect = item.expectedAnswerTerms ? item.expectedAnswerTerms.every(term => answerText.includes(term.normalize('NFKC').toLowerCase())) : undefined;
    const expected = item.expectedRefs;
    const hit = expected
      ? expected.some((ref) => top.includes(ref))
      : undefined;
    if (expected) {
      goldCount++;
      if (hit) goldHits++;
      returnedForGold += top.length;
      goldOverlap += top.filter((ref) => expected.includes(ref)).length;
    }
    const intent = item.expectedIntent
      ? response.plan.userIntent.includes(item.expectedIntent as any)
      : undefined;
    if (item.expectedIntent) {
      intentCount++;
      if (intent) intentHits++;
    }
    const abstained = ["limitation", "clarification"].includes(
      response.plan.responseType,
    );
    if (item.abstain) {
      abstentionCount++;
      if (abstained) abstentionHits++;
    }
    if (!item.abstain && !abstained) supported++;
    if (item.category === "follow-up" && expected) {
      followupCount++;
      if (hit) followupHits++;
    }
    peakHeap = Math.max(peakHeap, process.memoryUsage().heapUsed);
    results.push({
      id: item.id,
      category: item.category,
      question: item.question,
      expectedRefs: expected,
      topReferences: top,
      retrievalHit: hit,
      expectedAnswerTerms: item.expectedAnswerTerms,
      answerTermsCorrect,
      intentCorrect: intent,
      expectedAbstention: item.abstain,
      abstained,
      responseType: response.plan.responseType,
      failureReason: response.plan.failureReason,
      latencyMs: Number(ms.toFixed(3)),
    });
  }
} finally {
  globalThis.fetch = previousFetch;
}
const sorted = [...elapsed].sort((a, b) => a - b),
  percentile = (p: number) =>
    sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * p))];
const report = {
  generatedAt: new Date().toISOString(),
  cases: BENCHMARK_CASES.length,
  hardware: {
    platform: process.platform,
    architecture: process.arch,
    node: process.version,
    cpu: os.cpus()[0]?.model,
    logicalCores: os.cpus().length,
  },
  metrics: {
    retrievalRecallAt5: goldHits / goldCount,
    provisionalAnswerTermMatch: results.filter(r=>r.answerTermsCorrect===true).length / Math.max(1,results.filter(r=>typeof r.answerTermsCorrect==='boolean').length),
    categoryBreakdown: Object.fromEntries([...new Set(results.map(r=>r.category))].map(category=>{const rows=results.filter(r=>r.category===category); const gold=rows.filter(r=>typeof r.retrievalHit==='boolean'); const terms=rows.filter(r=>typeof r.answerTermsCorrect==='boolean');return [category,{cases:rows.length,retrievalHits:gold.filter(r=>r.retrievalHit).length,retrievalCases:gold.length,answerTermHits:terms.filter(r=>r.answerTermsCorrect).length,answerTermCases:terms.length,abstentions:rows.filter(r=>r.abstained).length}]})),
    retrievalCases: goldCount,
    goldReferenceOverlapPrecisionAt5: goldOverlap / returnedForGold,
    citationValidity: validCitations / (citationCount || 1),
    citations: citationCount,
    sourceLinkedClaimRate: sourceLinkedClaims / (claimCount || 1),
    claims: claimCount,
    intentAccuracy: intentHits / intentCount,
    intentCases: intentCount,
    followupRetrievalAccuracy: followupHits / followupCount,
    followupCases: followupCount,
    unsupportedAnswerAbstention: abstentionHits / abstentionCount,
    abstentionCases: abstentionCount,
    nonAbstainingCoverage:
      supported / (BENCHMARK_CASES.length - abstentionCount),
    distinctAnswerRatio: answers.size / BENCHMARK_CASES.length,
    indexInitializationMs: indexMs,
    p50ResponseMs: percentile(0.5),
    p95ResponseMs: percentile(0.95),
    maxResponseMs: Math.max(...elapsed),
    peakHeapMiB: peakHeap / 1024 / 1024,
    totalRunMs: performance.now() - beginning,
  },
  limitations: [
    "This is a reproducible desktop Node benchmark, not a midrange-mobile latency measurement. Browser worker initialization and offline reload are measured separately.",
    "Gold reference overlap is an incomplete-reference proxy, not expert-judged semantic evidence precision. Other contextually valid supporting references can reduce overlap precision.",
    "Source-linked claim rate checks evidence identifiers; it does not replace independent human review of whether each source entails the claim.",
    "Coverage is non-abstention, not an assertion that all answers are complete. Distinct answer ratio is a mechanical diversity measure, not a human judgment of conversational quality.",
    "No semantic model is installed; semantic-model latency is not measured.",
    "Candidate fact answer terms are provisional, and substring matching is not semantic correctness. Chapter lookup stress tests are reported separately from natural-language reasoning.",
  ],
  results,
};
fs.mkdirSync("docs/sharp", { recursive: true });
fs.writeFileSync(
  "docs/sharp/benchmark-results.json",
  JSON.stringify(report, null, 2),
);
if (
  validCitations !== citationCount ||
  sourceLinkedClaims !== claimCount ||
  results.some(
    (r) =>
      r.retrievalHit === false ||
      r.answerTermsCorrect === false ||
      r.intentCorrect === false ||
      (r.expectedAbstention && !r.abstained),
  )
)
  process.exitCode = 1;
console.log(
  JSON.stringify(
    {
      cases: report.cases,
      metrics: report.metrics,
      failedExpectedCases: results
        .filter(
          (r) =>
            r.retrievalHit === false ||
      r.answerTermsCorrect === false ||
            r.intentCorrect === false ||
            (r.expectedAbstention && !r.abstained),
        )
        .map((r) => ({
          id: r.id,
          question: r.question,
          top: r.topReferences,
          responseType: r.responseType,
        })),
      report: path.resolve("docs/sharp/benchmark-results.json"),
    },
    null,
    2,
  ),
);
