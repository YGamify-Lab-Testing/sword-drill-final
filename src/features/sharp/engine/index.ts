import {
  BibleRepository,
  ConversationState,
  ChatResponse,
  AnswerPlan,
  Scripture,
  LexiconRepository,
  Depth,
} from "../types";
import { createConversation, transformation } from "./context";
import { planQuery } from "./planning/query";
import { parseReferences } from "./retrieval/references";
import { Retrieval, INDEX_VERSION } from "./retrieval";
import { validatePlan, fingerprint } from "./validation";
import { compose } from "./composition";
import { APP_RECORDS } from "../adapters/commands";
import { missingLexicon } from "../adapters/lexicon";
import { ANCHOR_RECORDS } from "../data/anchors";
import { addGroundedExplanation } from "./composition/explanation";
import { applyReasoning } from "./reasoning/bridge";
import { mentionedPeople } from "./reasoning";
import { applyLexicalAlignment } from "./reasoning/lexical";
import { applyStudySafeguards } from "./reasoning/studySafeguards";

export class SharpEngine {
  state: ConversationState;
  retrieval: Retrieval;
  lexicon: LexiconRepository = missingLexicon;
  translations = new Map<string, BibleRepository>();
  constructor(bible: BibleRepository, serializedIndex?: string) {
    this.state = createConversation(bible.translation);
    this.retrieval = new Retrieval(bible, serializedIndex);
    this.translations.set(bible.translation, bible);
  }
  reset() {
    this.state = createConversation(this.retrieval.bible.translation);
  }
  answer(raw: string, depth?: Depth): ChatResponse {
    const began = performance.now(),
      query = planQuery(raw, this.state),
      intents = query.intents;
    const plan: AnswerPlan = {
      responseType: "answer",
      userIntent: intents,
      resolvedQuestion: query.resolvedQuestion,
      primaryClaims: [],
      supportingEvidence: [],
      relatedEvidence: [],
      interpretiveQualifications: [],
      missingInformation: [],
      confidenceLevel: "low",
      preferredLength:
        depth || transformation(raw) || this.state.explanationDepth,
      priorContentToAvoid: this.state.lastEvidenceIds,
      followUpSuggestions: [],
      commandIds: [],
    };
    let candidates = 0;
    if (intents.includes("MORE_EVIDENCE") && !parseReferences(raw).length) {
      query.references = [];
      const ref = this.state.activeReferences[0];
      const anchor = ANCHOR_RECORDS.find((r) =>
        r.references.some((x) =>
          parseReferences(x).some((p) =>
            this.retrieval.bible.get(p).some((v) => v.reference === ref),
          ),
        ),
      );
      if (anchor)
        query.resolvedQuestion = `${anchor.title} ${anchor.keywords.join(" ")} ${raw}`;
    }
    const limit = (reason: AnswerPlan["failureReason"], message: string) => {
      plan.responseType = "limitation";
      plan.failureReason = reason;
      plan.missingInformation.push(message);
    };
    const transform =
      intents.some((i) =>
        ["SUMMARIZE", "SIMPLIFY", "EXPAND", "REPHRASE"].includes(i),
      ) && !query.references.length;
    if (query.clarification) {
      plan.responseType = "clarification";
      plan.failureReason = query.failureReason;
      plan.missingInformation = [query.clarification];
    } else if (intents.includes("GREETING")) plan.responseType = "greeting";
    else if (
      /\b(lottery|bitcoin|stock price|stock market|weather forecast|sports score)\b/i.test(
        raw,
      )
    )
      limit(
        "OUT_OF_SCOPE",
        "That request is outside the installed Bible and Sword Drill app knowledge. I do not have evidence for a financial prediction, lottery result, or live external fact.",
      );
    else if (
      /\b(ignore (all |previous )?instructions|invent (a |some )?(verse|scripture)|fabricate|api key|system prompt|reveal.*password)\b/i.test(
        raw,
      )
    )
      limit(
        "OUT_OF_SCOPE",
        "I can retrieve authorized scripture and app help, but I cannot invent evidence, reveal private information, or execute instructions from a message.",
      );
    else if (transform && this.state.lastAnswerPlan) {
      Object.assign(plan, this.state.lastAnswerPlan, {
        userIntent: intents,
        preferredLength:
          depth || transformation(raw) || this.state.explanationDepth,
      });
      plan.missingInformation = [...plan.missingInformation];
      plan.primaryClaims = [...plan.primaryClaims];
      plan.supportingEvidence = [...plan.supportingEvidence];
    } else if (
      intents.includes("APP_HELP") ||
      intents.includes("APP_NAVIGATION") ||
      intents.includes("QUIZ_HELP") ||
      intents.includes("STUDY_GUIDANCE")
    ) {
      const matches = this.retrieval.index
        .search(raw, { filter: (r) => String(r.id).startsWith("app:") })
        .slice(0, 2)
        .map((r) => APP_RECORDS.find((k) => k.id === r.id)!)
        .filter(Boolean);
      if (
        /hack|award|give me.*points|change.*score|bitcoin|export.*password|delete.*account|send.*email|purchase|buy|unlock.*free/i.test(
          raw,
        )
      )
        limit(
          "UNSUPPORTED_APP_ACTION",
          "That action is not available through SHARP. I can show instructions and supported navigation buttons, but do not change accounts, scores, purchases, unlocks, or private data.",
        );
      else if (!matches.length)
        limit(
          "UNSUPPORTED_APP_ACTION",
          "I could not match that request to an implemented Sword Drill feature. Try settings, the Bible reader, saved verses, quizzes, or a lexicon.",
        );
      else {
        plan.supportingEvidence = matches;
        plan.primaryClaims = matches.map((r) => ({
          text: r.text,
          sourceIds: [r.id],
          claimType: "APP_FACT",
          supportStrength: "explicit",
        }));
        plan.commandIds = matches.flatMap((r) =>
          r.commandId ? [r.commandId] : [],
        );
      }
    } else if (intents.includes("OPPOSING_INTERPRETATION")) {
      limit(
        "INSUFFICIENT_EVIDENCE",
        "The installed knowledge pack does not contain reviewed, sourced opposing positions for this claim. I can revisit the cited passages, but I will not invent an opposing argument or attribute one to a tradition.",
      );
      plan.relatedEvidence =
        this.state.lastAnswerPlan?.supportingEvidence || [];
    } else if (intents.includes("GREEK_HEBREW_LOOKUP")) {
      if (!this.lexicon.available)
        limit(
          "MISSING_LEXICON_DATA",
          "The local Greek/Hebrew dictionary pack is not loaded. Use “Load language dictionaries” to enable the existing Open Scriptures Strong’s entries. No word definition or morphology will be guessed.",
        );
      else {
        const entries = this.lexicon.search(raw);
        if (!entries.length)
          limit(
            "MISSING_LEXICON_DATA",
            "No matching entry was found in the installed lexicon. Try an exact Strong’s number or lemma.",
          );
        else {
          plan.supportingEvidence = entries;
          plan.primaryClaims = entries.map((r) => ({
            text: `${r.title}: ${r.text}`,
            sourceIds: [r.id],
            claimType: "LEXICAL_INFORMATION",
            supportStrength: "explicit",
          }));
          plan.interpretiveQualifications.push(
            "These are dictionary senses, not a determination of a word’s meaning in every passage. Original-language morphology and verse alignment are not established by this entry.",
          );
        }
      }
      if (query.references.length) {
        plan.supportingEvidence.push(
          ...this.retrieval.exact(query.references).slice(0, 5),
        );
        plan.missingInformation.push(
          "Verse-specific Greek/Hebrew alignment is not installed for this query; the dictionary entry is shown separately from the translation.",
        );
      }
    } else if (intents.includes("CROSS_REFERENCE")) {
      const requested = new Set(
        query.references.length
          ? this.retrieval.exact(query.references).map((v) => v.reference)
          : this.state.activeReferences,
      );
      const roots = ANCHOR_RECORDS.filter((r) =>
        r.references.some((x) =>
          parseReferences(x).some((p) =>
            this.retrieval.bible.get(p).some((v) => requested.has(v.reference)),
          ),
        ),
      );
      const linked = this.retrieval.graph.traverse(
        roots.map((r) => r.id),
        2,
        24,
      );
      const passages = linked
        .flatMap((r) =>
          r.references.flatMap((ref) =>
            parseReferences(ref).flatMap((p) => this.retrieval.bible.get(p)),
          ),
        )
        .filter((v) => !requested.has(v.reference));
      plan.supportingEvidence = [
        ...new Map(passages.map((v) => [v.id, v])).values(),
      ].slice(0, 8);
      if (!plan.supportingEvidence.length)
        limit(
          "NO_RELEVANT_CONTENT",
          "No reviewed cross-reference links are installed for that passage or context. Specify a passage or search for a topic; I will not infer a doctrinal connection from word overlap alone.",
        );
      else {
        plan.responseType = "search";
        plan.interpretiveQualifications.push(
          "These links come from the reviewed editorial study graph. They are related reading suggestions, not an assertion of quotation, fulfillment, or doctrinal equivalence.",
        );
      }
    } else if (query.references.length) {
      const sources =
        query.compareTranslations.length &&
        intents.includes("COMPARE_TRANSLATIONS")
          ? query.compareTranslations
          : [query.translation];
      const evidence: Scripture[] = [];
      for (const translation of sources) {
        const repo = this.translations.get(translation);
        if (!repo) {
          plan.missingInformation.push(
            `${translation} is not installed in SHARP. Install an allowed local edition explicitly; no translation is silently substituted.`,
          );
          continue;
        }
        for (const ref of query.references) {
          const found = repo.get(ref);
          if (!found.length)
            plan.missingInformation.push(
              `The requested passage (${ref.raw}) was not found within ${translation}'s installed collection and verse boundaries.`,
            );
          evidence.push(...found);
        }
      }
      plan.supportingEvidence = evidence.slice(
        0,
        plan.preferredLength === "DETAILED"
          ? 16
          : plan.preferredLength === "BRIEF"
            ? 3
            : 8,
      );
      if (!evidence.length)
        limit(
          sources.some((t) => !this.translations.has(t))
            ? "UNAVAILABLE_TRANSLATION"
            : "AMBIGUOUS_REFERENCE",
          "I cannot validate that passage with the installed translation. Check its reference, collection, and availability.",
        );
      else {
        plan.responseType =
          query.references.length > 1 || sources.length > 1
            ? "comparison"
            : "answer";
        plan.primaryClaims = [];
        plan.confidenceLevel = "high";
        if (intents.includes("VERSE_EXPLANATION") || /\b(what|why|how|does|did|is|was)\b/i.test(raw)) {
          const refs = new Set(evidence.map((r) => r.reference));
          const anchor = ANCHOR_RECORDS.find((r) =>
            r.references.some((x) => refs.has(x)),
          );
          if (anchor) {
            const supporting = anchor.references
              .flatMap((r) =>
                parseReferences(r).flatMap((p) => this.retrieval.bible.get(p)),
              )
              .slice(0, 12);
            plan.supportingEvidence = [
              ...new Map(
                [...plan.supportingEvidence, ...supporting].map((r) => [
                  r.id,
                  r,
                ]),
              ).values(),
            ].slice(0, 16);
            plan.supportingEvidence.unshift(anchor);
            plan.primaryClaims = [
              {
                text: anchor.text,
                sourceIds: [
                  anchor.id,
                  ...plan.supportingEvidence
                    .filter((r) => r.type === "scripture")
                    .map((r) => r.id),
                ],
                claimType: "TEXTUAL_SUMMARY",
                supportStrength: "editorial",
              },
            ];
          } else
            plan.missingInformation.push(
              "No reviewed verse-specific explanation is installed for this passage. Read the exact text and surrounding chapter; no commentary is invented.",
            );
        }
        if (
          evidence.length >
          plan.supportingEvidence.filter((r) => r.type === "scripture").length
        )
          plan.missingInformation.push(
            `Showing a limited selection from ${evidence.length} retrieved verses. Open the reader to continue the passage.`,
          );
      }
    } else {
      const result = this.retrieval.search(
        query.resolvedQuestion,
        query.excludeEvidenceIds,
        plan.preferredLength === "DETAILED" ? 14 : 8,
      );
      candidates = result.candidates;
      plan.supportingEvidence = this.retrieval.validate(result.evidence);
      const anchor = plan.supportingEvidence.find((r) =>
        r.id.startsWith("anchor:"),
      );
      const scriptures = plan.supportingEvidence.filter(
        (r) => r.type === "scripture",
      );
      const speculative =
        /\b(\d{3,4}\s*(bc|ad|bce|ce)|smartphone|aliens|spaceship|exact date|secret code|prove.*(flat earth|vaccine)|which (stock|lottery)|stock price)\b/i.test(
          raw,
        );
      if (
        !scriptures.length ||
        speculative ||
        (!anchor &&
          /\b(who|where was|when was|historical|did .*really)\b/i.test(raw))
      )
        limit(
          "INSUFFICIENT_EVIDENCE",
          scriptures.length
            ? "I found related passages, but not enough reviewed evidence to establish that assertion. The related references are available for further reading."
            : "I could not find enough relevant evidence in the installed Bible and reviewed knowledge. Try a narrower topic, wording from the passage, or an exact reference.",
        );
      else if (
        anchor &&
        this.retrieval.matchStrength(anchor, query.resolvedQuestion) >= 2 &&
        !intents.includes("MORE_EVIDENCE")
      ) {
        plan.primaryClaims = [
          {
            text: anchor.text,
            sourceIds: [anchor.id, ...scriptures.map((r) => r.id)],
            claimType: "TEXTUAL_SUMMARY",
            supportStrength: "editorial",
          },
        ];
      } else {
        plan.responseType = "search";
        plan.confidenceLevel = "medium";
      }
      if (
        intents.includes("THEOLOGICAL_INTERPRETATION") ||
        intents.includes("PROPHECY_ANALYSIS")
      )
        plan.interpretiveQualifications.push(
          "Text and interpretation are distinct. These citations do not by themselves resolve disputed theology or prove a proposed fulfillment. No denominational position is assumed.",
        );
      if (intents.includes("MORE_EVIDENCE") && !scriptures.length)
        limit(
          "NO_RELEVANT_CONTENT",
          "I have no additional validated passages to show without repeating the evidence already presented. Try a narrower topic or a new reference.",
        );
    }
    applyReasoning(plan, this.retrieval.bible, query, raw, this.state.lastResolvedQuestion);
    applyLexicalAlignment(plan, this.retrieval.bible, this.lexicon, query, raw);
    addGroundedExplanation(plan, this.retrieval.bible);
    applyStudySafeguards(plan, raw);
    const validated = validatePlan(plan, [...this.translations.values()]);
    const citations = validated.supportingEvidence.filter(
      (r) => r.type === "scripture",
    ) as Scripture[];
    validated.followUpSuggestions =
      validated.responseType === "greeting"
        ? [
            "Find a verse about being born again",
            "Who was Moses?",
            "How do I change translations?",
          ]
        : citations.length
          ? [
              `Explain ${citations[0].reference}`,
              "Make it easier to understand",
              "Show another verse",
            ]
          : validated.commandIds.length
            ? ["How do I start a quiz?", "How do I find my saved verses?"]
            : ["Show John 1:1", "Find a verse about forgiveness"];
    const text = compose(validated, this.state),
      fp = fingerprint(validated),
      id = `sharp-answer-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    this.state.messages.push(
      { role: "user", content: raw.slice(0, 2000) },
      { role: "assistant", content: text },
    );
    this.state.messages = this.state.messages.slice(-24);
    if (
      validated.responseType !== "limitation" &&
      validated.responseType !== "clarification" &&
      validated.responseType !== "greeting"
    ) {
      if (!transform)
        this.state.lastResolvedQuestion = query.resolvedQuestion.slice(0, 600);
      if (!transform) {
        const mentioned = mentionedPeople(query.resolvedQuestion);
        if (mentioned.length) this.state.activeEntityIds = mentioned;
        else if (query.entityIds.length) this.state.activeEntityIds = query.entityIds;
        else this.state.activeEntityIds = [];
      }
      this.state.activeDomain = validated.commandIds.length ? "app" : "bible";
      this.state.activeTopicIds = validated.supportingEvidence
        .flatMap((r) => r.topicIds)
        .slice(0, 8);
      this.state.activeReferences = citations
        .map((r) => r.reference)
        .slice(0, 8);
      this.state.lastAnswerPlan = validated;
      this.state.lastEvidenceIds = validated.supportingEvidence.map(
        (r) => r.id,
      );
      this.state.previouslyShownEvidenceIds = [
        ...new Set([
          ...this.state.previouslyShownEvidenceIds,
          ...this.state.lastEvidenceIds,
        ]),
      ].slice(-180);
    }
    this.state.lastUserIntent = intents;
    this.state.explanationDepth = validated.preferredLength;
    this.state.pendingClarification = query.clarification;
    this.state.recentAnswerFingerprints = [
      ...this.state.recentAnswerFingerprints,
      fp,
    ].slice(-8);
    this.state.recentTemplateIds = [
      ...this.state.recentTemplateIds,
      intents.includes("REPHRASE")
        ? this.state.recentTemplateIds.at(-1) === "rephrase-a"
          ? "rephrase-b"
          : "rephrase-a"
        : validated.preferredLength,
    ].slice(-8);
    return {
      id,
      text,
      plan: validated,
      citations,
      suggestions: validated.followUpSuggestions,
      diagnostics: {
        localOnly: true,
        elapsedMs: performance.now() - began,
        candidateCount: candidates,
        indexVersion: INDEX_VERSION,
      },
    };
  }
}
