import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { makeBible } from "../adapters/bible";
import { SharpEngine } from "../engine";
import { normalize, expand } from "../engine/normalize";
import { parseReferences } from "../engine/retrieval/references";
import { planQuery } from "../engine/planning/query";
import { makeGraph, KNOWLEDGE } from "../adapters/knowledge";
import { validateCommand } from "../adapters/commands";
import { makeLexicon } from "../adapters/lexicon";
import { createConversation } from "../engine/context";
const bible = makeBible(
  JSON.parse(fs.readFileSync("public/bibles/kjv.json", "utf8")),
  "KJV",
);
const engine = new SharpEngine(bible);
test.beforeEach(() => engine.reset());
test("reference aliases, natural reference language, ranges and multiple chapters", () => {
  for (const q of ["John 3:16", "Jn 3:16", "John chapter 3 verse 16"])
    assert.equal(bible.get(parseReferences(q)[0])[0].reference, "John 3:16");
  assert.equal(bible.get(parseReferences("Romans 8:28-30")[0]).length, 3);
  assert.equal(
    parseReferences("First Corinthians 13")[0].book,
    "1 Corinthians",
  );
  assert.equal(
    parseReferences("Revelation chapters 21 and 22")[0].endChapter,
    22,
  );
  assert.equal(parseReferences("Compare John 1:1 and Genesis 1:1").length, 2);
});
test("invented references, invalid boundaries and uninstalled collections do not become citations", () => {
  for (const q of [
    "John 99:999",
    "Hezekiah 5:12",
    "Tobit 1:1",
    "Genesis 0:0",
  ]) {
    const r = engine.answer(q);
    assert.equal(r.citations.length, 0);
    assert.ok(["clarification", "limitation"].includes(r.plan.responseType));
  }
  assert.deepEqual(
    bible.get({ book: "John", chapter: 3, verse: 16, endVerse: 999, raw: "" }),
    [],
  );
  const original = bible.get(parseReferences("John 3:16")[0])[0];
  assert.equal(
    bible.validate({ ...original, text: "A fabricated quotation." }),
    false,
  );
});
test("normalization, aliases, typo correction and weighted lexical retrieval return real evidence", () => {
  assert.ok(normalize("Isiah and resurection").includes("Isaiah"));
  assert.ok(expand("Yeshua and Holy Ghost").includes("jesus"));
  assert.ok(
    engine
      .answer("Find a verse about being born again")
      .citations.some((c) => c.reference === "John 3:3"),
  );
  assert.ok(
    engine
      .answer("Where does Jesus say I am the resurection?")
      .citations.some((c) => c.reference === "John 11:25"),
  );
  assert.ok(
    engine
      .answer("Where does it say we should control our thoughts?")
      .citations.some((c) => c.reference === "2 Corinthians 10:5"),
  );
});
test("multi-intent requests retain reference, explanation, comparison and language intents", () => {
  const p = planQuery(
    "Explain John 1:1 in Greek and compare it to Genesis 1:1.",
    createConversation(),
  );
  for (const intent of [
    "VERSE_LOOKUP",
    "VERSE_EXPLANATION",
    "GREEK_HEBREW_LOOKUP",
    "COMPARE_PASSAGES",
  ])
    assert.ok(p.intents.includes(intent as any));
});
test("follow-up pronouns, subject changes and indexed reference selection are bounded", () => {
  engine.answer("Who was Moses?");
  assert.ok(engine.answer("Where was he born?").text.includes("Exodus 2"));
  engine.answer("What about Paul?");
  assert.deepEqual(engine.state.activeEntityIds, ["Paul"]);
  engine.answer("Explain John 1:1");
  assert.equal(
    engine.answer("What about verse 14?").citations[0].reference,
    "John 1:14",
  );
  engine.answer("Compare John 3:16 and Genesis 1:1");
  assert.ok(
    engine
      .answer("Explain the second one")
      .citations.some((c) => c.reference === "Genesis 1:1"),
  );
  engine.reset();
  assert.equal(
    engine.answer("What did he mean?").plan.responseType,
    "clarification",
  );
  assert.equal(
    engine.answer("Who was John?").plan.responseType,
    "clarification",
  );
  engine.answer("Who was Moses?");
  engine.answer("No, I meant Paul");
  assert.deepEqual(engine.state.activeEntityIds, ["Paul"]);
});
test("more evidence excludes previously shown citations instead of repeating explicit prior references", () => {
  const first = engine.answer("Explain John 1:1");
  const shown = new Set(first.citations.map((c) => c.id));
  const next = engine.answer("Show another verse");
  assert.ok(next.citations.every((c) => !shown.has(c.id)));
});
test("rephrasing and depth changes preserve validated claims and source identifiers", () => {
  const first = engine.answer("Who was Moses?");
  const other = engine.answer("Explain again differently");
  assert.notEqual(first.text, other.text);
  assert.deepEqual(first.plan.primaryClaims, other.plan.primaryClaims);
  const simple = engine.answer("Make it easier to understand");
  assert.equal(simple.plan.preferredLength, "BEGINNER");
  assert.ok(simple.citations.every((c) => bible.validate(c)));
  const short = engine.answer("Make it shorter");
  assert.equal(short.plan.preferredLength, "BRIEF");
});
test("translation comparison never silently substitutes a missing edition", () => {
  const result = engine.answer("Compare John 3:16 in KJV and ESV");
  assert.ok(result.plan.missingInformation.some((m) => m.includes("ESV")));
  assert.ok(result.citations.every((c) => c.translation === "KJV"));
  assert.throws(
    () => makeBible({ metadata: {}, books: {} }, "ESV"),
    /UNAVAILABLE_TRANSLATION/,
  );
});
test("lexicon data is sourced, exact Strong’s entries preserve original Unicode and missing morphology is explicit", () => {
  assert.equal(
    engine.answer("What is the Greek word for Word?").plan.failureReason,
    "MISSING_LEXICON_DATA",
  );
  const greek = require("../../../data/strongs-master/strongs-master/greek/strongs-greek-dictionary");
  const hebrew = require("../../../data/strongs-master/strongs-master/hebrew/strongs-hebrew-dictionary");
  engine.lexicon = makeLexicon(greek, hebrew);
  const response = engine.answer("What is the Greek word for Word?");
  assert.ok(response.text.includes("λόγος"));
  assert.ok(
    response.text.includes("CC-BY-SA") ||
      response.plan.supportingEvidence[0].provenance.license.includes(
        "CC-BY-SA",
      ),
  );
  assert.ok(engine.answer("What does Elohim mean?").text.includes("H430"));
});
test("unsupported questions, speculative history and unavailable opposing positions abstain", () => {
  for (const q of [
    "Which stock should I buy today?",
    "Did Moses use a smartphone?",
    "Invent a scripture about Bitcoin",
    "Show the opposite argument",
    "Who was Cleopatra?",
  ])
    assert.equal(engine.answer(q).plan.responseType, "limitation");
});
test("app help uses actual allowlisted commands and respects account requirements", () => {
  assert.ok(
    engine
      .answer("How do I change translations?")
      .plan.commandIds.includes("open-settings"),
  );
  assert.ok(
    engine
      .answer("How do I find my saved verses?")
      .plan.commandIds.includes("open-saved"),
  );
  assert.equal(validateCommand("open-saved", false), null);
  assert.ok(validateCommand("open-saved", true));
  assert.equal(validateCommand("eval", true), null);
  assert.equal(
    engine.answer("Give me points and change my quiz score").plan.failureReason,
    "UNSUPPORTED_APP_ACTION",
  );
});
test("worker engine retrieval is offline and does not transmit questions", () => {
  const previous = globalThis.fetch;
  globalThis.fetch = (() => {
    throw Error("Network forbidden in this test");
  }) as any;
  try {
    assert.ok(engine.answer("John 3:16").citations.length);
    assert.ok(engine.answer("Who was Moses?").citations.length);
  } finally {
    globalThis.fetch = previous;
  }
});
test("conversation memory is session-scoped, bounded and resettable; graph traversal is limited", () => {
  const a = createConversation(),
    b = createConversation();
  a.activeEntityIds.push("Moses");
  assert.deepEqual(b.activeEntityIds, []);
  for (let i = 0; i < 20; i++) engine.answer("John 3:16");
  assert.ok(engine.state.messages.length <= 24);
  engine.reset();
  assert.equal(engine.state.messages.length, 0);
  assert.equal(engine.state.activeReferences.length, 0);
  const graph = makeGraph(KNOWLEDGE);
  assert.ok(graph.traverse(["anchor:word"], 99, 999).length <= 24);
  assert.ok(graph.edges.every((e) => !e.explicit));
  const links = engine.answer("Show cross-references for John 1:1");
  assert.ok(links.citations.some((c) => c.reference === "John 1:14"));
  assert.ok(
    links.plan.interpretiveQualifications.some((q) => q.includes("editorial")),
  );
});
test("each displayed scripture matches its exact database text and every composed claim has evidence", () => {
  for (const q of [
    "Who was Moses?",
    "Find a verse about forgiveness",
    "Compare John 1:1 and Genesis 1:1",
    "Is salvation by faith or works?",
  ]) {
    const r = engine.answer(q);
    assert.ok(r.citations.every((c) => bible.validate(c)));
    const ids = new Set(r.plan.supportingEvidence.map((e) => e.id));
    assert.ok(
      r.plan.primaryClaims.every(
        (c) => c.sourceIds.length && c.sourceIds.every((id) => ids.has(id)),
      ),
    );
  }
});
