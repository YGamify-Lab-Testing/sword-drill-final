import { bcv_parser } from "bible-passage-reference-parser/esm/bcv_parser.js";
import * as lang from "bible-passage-reference-parser/esm/lang/en.js";
import { ParsedReference } from "../../types";
import { normalize } from "../normalize";
const BOOKS = [
  "Genesis",
  "Exodus",
  "Leviticus",
  "Numbers",
  "Deuteronomy",
  "Joshua",
  "Judges",
  "Ruth",
  "1 Samuel",
  "2 Samuel",
  "1 Kings",
  "2 Kings",
  "1 Chronicles",
  "2 Chronicles",
  "Ezra",
  "Nehemiah",
  "Esther",
  "Job",
  "Psalms",
  "Proverbs",
  "Ecclesiastes",
  "Song of Solomon",
  "Isaiah",
  "Jeremiah",
  "Lamentations",
  "Ezekiel",
  "Daniel",
  "Hosea",
  "Joel",
  "Amos",
  "Obadiah",
  "Jonah",
  "Micah",
  "Nahum",
  "Habakkuk",
  "Zephaniah",
  "Haggai",
  "Zechariah",
  "Malachi",
  "Matthew",
  "Mark",
  "Luke",
  "John",
  "Acts",
  "Romans",
  "1 Corinthians",
  "2 Corinthians",
  "Galatians",
  "Ephesians",
  "Philippians",
  "Colossians",
  "1 Thessalonians",
  "2 Thessalonians",
  "1 Timothy",
  "2 Timothy",
  "Titus",
  "Philemon",
  "Hebrews",
  "James",
  "1 Peter",
  "2 Peter",
  "1 John",
  "2 John",
  "3 John",
  "Jude",
  "Revelation",
];
const OSIS =
  "Gen Exod Lev Num Deut Josh Judg Ruth 1Sam 2Sam 1Kgs 2Kgs 1Chr 2Chr Ezra Neh Esth Job Ps Prov Eccl Song Isa Jer Lam Ezek Dan Hos Joel Amos Obad Jonah Mic Nah Hab Zeph Hag Zech Mal Matt Mark Luke John Acts Rom 1Cor 2Cor Gal Eph Phil Col 1Thess 2Thess 1Tim 2Tim Titus Phlm Heb Jas 1Pet 2Pet 1John 2John 3John Jude Rev".split(
    " ",
  );
const parser = new bcv_parser(lang);
parser.set_options({
  testaments: "on",
  book_alone_strategy: "ignore",
  book_sequence_strategy: "ignore",
  passage_existence_strategy: "bcv",
  invalid_passage_strategy: "ignore",
  zero_chapter_strategy: "error",
  zero_verse_strategy: "error",
});
export const CANON = new Set(BOOKS);
export function parseReferences(raw: string): ParsedReference[] {
  const query = normalize(raw).replace(
    /\bchapter\s+(\d+)\s+verse\s+(\d+)/gi,
    "$1:$2",
  );
  const result = parser.parse(query).osis();
  return result
    .split(",")
    .filter(Boolean)
    .slice(0, 12)
    .flatMap((osis: string) => {
      const [start, end] = osis.split("-"),
        [book, ch, v] = start.split(".");
      const canonical = BOOKS[OSIS.indexOf(book)];
      if (!canonical) return [];
      const e = end?.split(".");
      if (e && e[0] !== book) return [];
      return [
        {
          book: canonical,
          chapter: Number(ch),
          verse: v ? Number(v) : undefined,
          endChapter: e ? Number(e[1]) : undefined,
          endVerse: e?.[2] ? Number(e[2]) : undefined,
          raw,
        },
      ];
    });
}
export function looksLikeReference(query: string): boolean {
  return (
    /\b\w+\s+\d{1,4}\s*:\s*\d+/i.test(query) ||
    /\b(?:john|genesis|romans|psalm|revelation|tobit|maccabees|enoch|hezekiah)\s+\d+/i.test(
      query,
    )
  );
}
export function refText(ref: ParsedReference): string {
  return `${ref.book} ${ref.chapter}${ref.verse ? ":" + ref.verse : ""}${ref.endChapter ? "-" + (ref.endChapter !== ref.chapter ? ref.endChapter + ":" : "") + (ref.endVerse || "") : ""}`;
}
