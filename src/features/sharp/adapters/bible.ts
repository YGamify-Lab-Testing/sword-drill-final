import { BibleRepository, ParsedReference, Scripture } from "../types";
import { CANON } from "../engine/retrieval/references";
export const TRANSLATIONS = {
  KJV: {
    id: "kjv",
    size: "13 MB",
    license:
      "Public Domain (source metadata; territorial restrictions may apply)",
    version: "repository-2026-10-21",
  },
  ASV: {
    id: "asv",
    size: "13 MB",
    license: "Public Domain",
    version: "repository-2026-10-21",
  },
  WEB: {
    id: "web",
    size: "13 MB",
    license: "Public Domain",
    version: "repository-2026-10-21",
  },
  YLT: {
    id: "ylt",
    size: "5 MB",
    license: "Public Domain",
    version: "repository-2026-10-21",
  },
};
export function makeBible(raw: any, translation: string): BibleRepository {
  const registration = TRANSLATIONS[translation as keyof typeof TRANSLATIONS];
  if (!registration) throw Error("UNAVAILABLE_TRANSLATION");
  if (
    raw.metadata?.abbreviation?.toUpperCase() !== translation ||
    !raw.books ||
    !/public domain/i.test(raw.metadata?.copyright || "")
  )
    throw Error(
      "Translation identity or permitted source metadata could not be verified.",
    );
  const map = new Map<string, Scripture>(),
    verses: Scripture[] = [];
  for (const [sourceBook, chapters] of Object.entries(
    raw.books as Record<string, any>,
  )) {
    const book = sourceBook === "Psalm" ? "Psalms" : sourceBook;
    if (!CANON.has(book)) continue;
    for (const [chapter, values] of Object.entries(
      chapters as Record<string, any>,
    ))
      for (const [verse, text] of Object.entries(
        values as Record<string, any>,
      )) {
        if (
          typeof text !== "string" ||
          !text.trim() ||
          !/^\d+$/.test(chapter) ||
          !/^\d+$/.test(verse)
        )
          continue;
        const reference = `${book} ${chapter}:${verse}`,
          id = `${translation}:${reference}`;
        const r: Scripture = {
          id,
          type: "scripture",
          title: reference,
          text,
          keywords: [],
          references: [reference],
          topicIds: [],
          entityIds: [],
          book,
          chapter: Number(chapter),
          verse: Number(verse),
          reference,
          translation,
          provenance: {
            sourceId: `bible-${translation}`,
            sourceVersion: registration.version,
            path: `/bibles/${registration.id}.json`,
            license: registration.license,
            reviewStatus: "source-transcription",
          },
        };
        map.set(reference, r);
        verses.push(r);
      }
  }
  if (verses.length < 1000)
    throw Error("Bible pack is incomplete or its schema is unsupported.");
  return {
    translation,
    version: registration.version,
    verses,
    get(ref: ParsedReference) {
      if (
        !CANON.has(ref.book) ||
        !Number.isInteger(ref.chapter) ||
        ref.chapter < 1
      )
        return [];
      const endChapter = ref.endChapter || ref.chapter;
      if (endChapter < ref.chapter || endChapter - ref.chapter > 22) return [];
      const first = ref.verse || 1;
      if (!map.has(`${ref.book} ${ref.chapter}:${first}`)) return [];
      if (ref.endVerse && !map.has(`${ref.book} ${endChapter}:${ref.endVerse}`))
        return [];
      if (!map.has(`${ref.book} ${endChapter}:1`)) return [];
      const result = verses.filter(
        (v) =>
          v.book === ref.book &&
          v.chapter >= ref.chapter &&
          v.chapter <= endChapter &&
          (v.chapter !== ref.chapter || v.verse >= first) &&
          (v.chapter !== endChapter ||
            v.verse <=
              (ref.endVerse ||
                (ref.verse && endChapter === ref.chapter ? ref.verse : 999))),
      );
      return result
        .sort((a, b) => a.chapter - b.chapter || a.verse - b.verse)
        .slice(0, 200);
    },
    validate(verse) {
      const original = map.get(verse.reference);
      return (
        !!original &&
        original.translation === verse.translation &&
        original.text === verse.text &&
        original.id === verse.id
      );
    },
  };
}
