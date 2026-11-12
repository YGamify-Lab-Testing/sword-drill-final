const REPLACEMENTS: [RegExp, string][] = [
  [/\bresurection\b/gi, "resurrection"],
  [/\bisiah\b/gi, "Isaiah"],
  [/\bjesus['’]s\b/gi, "Jesus"],
  [/\byeshua\b/gi, "Jesus"],
  [/\bholy ghost\b/gi, "Holy Spirit"],
  [
    /\b(first|1st)\s+(?=corinthians|samuel|kings|chronicles|thessalonians|timothy|peter|john)/gi,
    "1 ",
  ],
  [
    /\b(second|2nd)\s+(?=corinthians|samuel|kings|chronicles|thessalonians|timothy|peter|john)/gi,
    "2 ",
  ],
  [/\b(third|3rd)\s+(?=john)/gi, "3 "],
];
export function normalize(query: string): string {
  let value = String(query)
    .normalize("NFKC")
    .replace(/[’‘]/g, "'")
    .replace(/[–—]/g, "-")
    .trim()
    .slice(0, 2000);
  for (const [pattern, replacement] of REPLACEMENTS)
    value = value.replace(pattern, replacement);
  return value.replace(/\s+/g, " ");
}
const STOP = new Set(
  "the a an is are was were does did do it that this those these i me my you your he she they them to of and or in on for from about with where who what how why when please find show tell explain bible scripture verse verses says say mean means".split(
    " ",
  ),
);
export function tokens(text: string): string[] {
  return (
    normalize(text)
      .toLowerCase()
      .match(/[\p{L}\p{N}]+/gu)
      ?.filter((t) => !STOP.has(t)) || []
  );
}
export function stem(term: string): string {
  return term.length > 5 ? term.replace(/(ing|edly|ed|s)$/, "") : term;
}
export const ALIASES: Record<string, string[]> = {
  jesus: ["christ", "messiah", "yeshua"],
  resurrection: ["risen", "rose again", "raised from the dead"],
  "holy spirit": ["holy ghost"],
  "born again": ["new birth", "born anew"],
  thoughts: ["mind", "thinking", "take captive"],
  "one body": ["many members", "body of christ"],
  preexistence: ["before abraham", "before the world", "existed before"],
  betrayal: ["betrayed", "judas"],
  forgiveness: ["forgive", "forgiven"],
  moses: ["moses", "egypt", "pharaoh"],
  paul: ["apostle paul", "saul of tarsus"],
};
export function expand(query: string): string {
  const lower = query.toLowerCase();
  const extras = Object.entries(ALIASES)
    .filter(
      ([key, values]) =>
        lower.includes(key) || values.some((v) => lower.includes(v)),
    )
    .flatMap(([key, values]) => [key, ...values]);
  return [...new Set([...tokens(query), ...extras.flatMap(tokens)])].join(" ");
}
ALIASES.forgiveness.push("forgiving");
ALIASES.love = ["loving", "love one another"];
ALIASES.temptation = ["tempted", "testing in the wilderness"];
