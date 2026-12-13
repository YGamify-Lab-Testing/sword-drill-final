import MiniSearch from "minisearch";
import {
  BibleRepository,
  KnowledgeRecord,
  ParsedReference,
  Scripture,
} from "../../types";
import { expand, tokens, stem } from "../normalize";
import { parseReferences } from "./references";
import { KNOWLEDGE, makeGraph } from "../../adapters/knowledge";
export const INDEX_VERSION = "sharp2-bm25-2.1.0";
export const INDEX_OPTIONS = {
  fields: ["title", "text", "keywords"],
  idField: "id",
  processTerm: (term: string) => stem(term.toLowerCase()),
  extractField: (record: any, field: string) =>
    Array.isArray(record[field]) ? record[field].join(" ") : record[field],
  searchOptions: {
    boost: { title: 3, keywords: 4, text: 1 },
    prefix: true,
    fuzzy: 0.15,
    combineWith: "OR" as const,
  },
};
export class Retrieval {
  index: MiniSearch;
  records = new Map<string, KnowledgeRecord>();
  graph = makeGraph(KNOWLEDGE);
  constructor(
    public bible: BibleRepository,
    serialized?: string,
  ) {
    const all = [...bible.verses, ...KNOWLEDGE];
    all.forEach((r) => this.records.set(r.id, r));
    try {
      this.index = serialized
        ? MiniSearch.loadJSON(serialized, INDEX_OPTIONS)
        : new MiniSearch(INDEX_OPTIONS);
      if (!serialized) this.index.addAll(all);
    } catch {
      this.index = new MiniSearch(INDEX_OPTIONS);
      this.index.addAll(all);
    }
  }
  search(
    query: string,
    exclude: string[] = [],
    limit = 8,
  ): { evidence: KnowledgeRecord[]; candidates: number } {
    const terms = tokens(query),
      expanded = expand(query);
    const lexical = this.index
      .search(terms.join(" "), { fuzzy: 0.15, prefix: true })
      .slice(0, 120);
    const synonyms = this.index.search(expanded, { fuzzy: 0.1 }).slice(0, 120);
    const score = new Map<string, number>();
    [lexical, synonyms].forEach((list) =>
      list.forEach((hit, i) =>
        score.set(
          String(hit.id),
          (score.get(String(hit.id)) || 0) + 1 / (60 + i + 1),
        ),
      ),
    );
    const ranked = [...score]
      .sort((a, b) => b[1] - a[1])
      .map(([id]) => this.records.get(id)!)
      .filter((r) => r && !exclude.includes(r.id));
    // Preserve exact phrases as a separate signal, not fabricated semantic confidence.
    const quoted = [...query.matchAll(/"([^"]{3,})"/g)].map((m) =>
      m[1].toLowerCase(),
    );
    const top = ranked
      .map((r, i) => ({
        r,
        rank: i,
        boost: quoted.some((p) => r.text.toLowerCase().includes(p)) ? 100 : 0,
      }))
      .sort((a, b) => b.boost - a.boost || a.rank - b.rank)
      .slice(0, 60)
      .map((x) => x.r);
    const anchors = KNOWLEDGE.filter((r) => r.id.startsWith("anchor:"));
    const best = anchors
      .sort(
        (a, b) => this.matchStrength(b, query) - this.matchStrength(a, query),
      )
      .find((r) => this.matchStrength(r, query) >= 1);
    const scripture: Scripture[] = [];
    if (best && this.matchStrength(best, query) >= 1) {
      const groups = best.references.flatMap((reference) =>
        parseReferences(reference).map((parsed) => this.bible.get(parsed)),
      );
      for (let offset = 0; offset < 40; offset++)
        for (const group of groups)
          if (group[offset]) scripture.push(group[offset]);
    }
    const unique = new Map<string, KnowledgeRecord>();
    const sourceList =
      best && this.matchStrength(best, query) >= 2
        ? [best, ...scripture]
        : [...(best ? [best] : []), ...scripture, ...top];
    for (const r of sourceList)
      if (!exclude.includes(r.id) && !unique.has(r.id)) unique.set(r.id, r);
    return {
      evidence: [...unique.values()].slice(0, limit),
      candidates: score.size,
    };
  }
  matchStrength(record: KnowledgeRecord, query: string): number {
    const lower = query.toLowerCase(),
      expanded = expand(query),
      entities = new Set([
        "jesus",
        "christ",
        "moses",
        "paul",
        "abraham",
        "david",
        "peter",
        "judas",
        "nicodemus",
      ]);
    const directWho = /^(who (is|was)|what about)\b/.test(lower);
    if (
      record.id === "anchor:born-again" &&
      !/born again|born anew|new birth|nicodemus|spirit/i.test(query)
    )
      return 0;
    if (record.id === "anchor:faith-works" && !/works|salvation|saved|grace|justifi/i.test(query)) return 0;
    if (record.id === "anchor:trinity" && /(?:is jesus god|deity of christ|divinity of christ)/i.test(query) && !/trinity|godhead/i.test(query)) return 0;
    if (record.id === "anchor:divinity-christ" && /trinity|godhead/i.test(query)) return 0;
    const titleMatch = directWho
      ? tokens(record.title).filter(
          (t) => entities.has(t) && tokens(query).includes(t),
        ).length * 5
      : 0;
    const keywordScore = record.keywords.reduce((n, k) => {
      const direct = k.includes(" ")
        ? lower.includes(k)
        : tokens(query).includes(k.toLowerCase());
      const related = tokens(expanded).includes(k.toLowerCase());
      return (
        n +
        (direct || related
          ? entities.has(k.toLowerCase())
            ? 0.15
            : (k.includes(" ") ? 5 : 3) * (direct ? 1 : 0.35)
          : 0)
      );
    }, 0);
    return (
      keywordScore +
      titleMatch +
      tokens(record.title).filter(
        (t) => !entities.has(t) && tokens(expanded).includes(t),
      ).length
    );
  }
  exact(refs: ParsedReference[]): Scripture[] {
    return refs.flatMap((ref) => this.bible.get(ref));
  }
  validate(records: KnowledgeRecord[]): KnowledgeRecord[] {
    return records.filter((r) =>
      r.type === "scripture"
        ? this.bible.validate(r as Scripture)
        : this.records.get(r.id)?.text === r.text,
    );
  }
  serialize(): string {
    return JSON.stringify(this.index);
  }
}
