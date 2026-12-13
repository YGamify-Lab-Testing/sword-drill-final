import { Intent } from "../../types";
export function recognize(
  query: string,
  hasRefs: boolean,
  hasContext: boolean,
): { intents: Intent[]; confidence: number } {
  const q = query.toLowerCase(),
    intents: Intent[] = [];
  const add = (condition: boolean, intent: Intent) => {
    if (condition) intents.push(intent);
  };
  add(
    /^(hello|hi|hey|good (morning|evening|afternoon))[!. ]*$/.test(q),
    "GREETING",
  );
  add(
    /(?:how|where|can|open|show).*(sword drill|app|settings|translation|saved|verse bank|quiz|lexicon|study plan|greek study|hebrew study)|^(open|navigate|take me|go to)\b/.test(
      q,
    ),
    "APP_HELP",
  );
  add(/^(open|navigate|take me|go to)\b/.test(q), "APP_NAVIGATION");
  add(/quiz|exam|score|points/.test(q), "QUIZ_HELP");
  add(/study (plan|guidance)|how.*study/.test(q), "STUDY_GUIDANCE");
  add(hasRefs, "VERSE_LOOKUP");
  add(/find|where does|where.*say|verse about/.test(q), "VERSE_SEARCH");
  add(/\bwho\b/.test(q), "PERSON_QUESTION");
  add(/\b(when|happened|event|timeline)\b/.test(q), "EVENT_QUESTION");
  add(
    /\b(explain|meaning|mean)\b/.test(q),
    hasRefs ? "VERSE_EXPLANATION" : "TOPIC_EXPLANATION",
  );
  add(/compar|difference|versus|\bvs\b/.test(q), "COMPARE_PASSAGES");
  add(
    /compar.*(translation|kjv|web|asv|ylt)|difference.*(translation|kjv|web|asv|ylt)/.test(
      q,
    ),
    "COMPARE_TRANSLATIONS",
  );
  add(
    /cross.reference|connect.*genesis|related passage/.test(q),
    "CROSS_REFERENCE",
  );
  add(/prophe|fulfill/.test(q), "PROPHECY_ANALYSIS");
  add(
    /greek|hebrew|aramaic|lemma|strong'?s|morpholog|transliterat|\b[gh]\d{1,5}\b|elohim|logos/.test(
      q,
    ),
    "GREEK_HEBREW_LOOKUP",
  );
  add(
    /trinity|godhead|jesus.*god|faith.*works|oppos|interpret|denominat|doctrine/.test(
      q,
    ),
    "THEOLOGICAL_INTERPRETATION",
  );
  add(/summari[sz]|shorter|brief/.test(q), "SUMMARIZE");
  add(/simplif|easier|beginner|simple(r)? words/.test(q), "SIMPLIFY");
  add(/expand|more detail|deeper|longer/.test(q), "EXPAND");
  add(
    /rephrase|differently|explain again|say.*another way/.test(q),
    "REPHRASE",
  );
  add(
    /another (verse|passage|example)|show.*another|more evidence|where else|what else/.test(
      q,
    ),
    "MORE_EVIDENCE",
  );
  add(
    /oppos|other (argument|interpretation|view)|against that/.test(q),
    "OPPOSING_INTERPRETATION",
  );
  add(
    hasContext &&
      /^(what about|and |but |why|where else|show.*another|explain (it|that)|make it|what did he|what did she)/.test(
        q,
      ),
    "FOLLOW_UP",
  );
  if (!intents.length)
    intents.push(
      /\b(who|what|where|how|why|did|is|was)\b/.test(q)
        ? "FACTUAL_QUESTION"
        : "UNKNOWN",
    );
  return {
    intents: [...new Set(intents)],
    confidence: intents.includes("VERSE_LOOKUP")
      ? 0.98
      : intents.includes("GREETING")
        ? 0.99
        : intents.length > 1
          ? 0.85
          : 0.6,
  };
}
