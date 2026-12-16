// Selected occurrence-specific manual grammatical annotations; not a full morphology database.
export const MORPHOLOGY=[
 {
  "reference": "John 10:30",
  "language": "Greek",
  "form": "ἕν",
  "lemma": "εἷς",
  "strongs": "G1520",
  "parse": "Numeral, neuter singular (nominative/accusative form)",
  "gloss": "one",
  "note": "Predicative use with plural ἐσμεν; grammatical gender alone does not settle the nature of unity.",
  "source": "Selected original-language form, manually annotated; cross-check Bible Hub interlinear analysis",
  "url": "https://biblehub.com/text/john/10-30.htm"
 },
 {
  "reference": "John 10:30",
  "language": "Greek",
  "form": "ἐσμεν",
  "lemma": "εἰμί",
  "strongs": "G1510",
  "parse": "Verb, present active indicative, first-person plural",
  "gloss": "we are",
  "note": "Plural verb; distinguish grammatical number from theological interpretation.",
  "source": "Selected original-language form, manually annotated; cross-check Bible Hub interlinear analysis",
  "url": "https://biblehub.com/text/john/10-30.htm"
 },
 {
  "reference": "John 10:30",
  "language": "Greek",
  "form": "πατὴρ",
  "lemma": "πατήρ",
  "strongs": "G3962",
  "parse": "Noun, nominative masculine singular",
  "gloss": "father",
  "note": "Nominative noun with article in the coordinated subject.",
  "source": "Selected original-language form, manually annotated; cross-check Bible Hub interlinear analysis",
  "url": "https://biblehub.com/text/john/10-30.htm"
 },
 {
  "reference": "John 1:1",
  "language": "Greek",
  "form": "ἀρχῇ",
  "lemma": "ἀρχή",
  "strongs": "G746",
  "parse": "Noun, dative feminine singular",
  "gloss": "beginning",
  "note": "Dative after ἐν.",
  "source": "Selected original-language form, manually annotated; cross-check Bible Hub interlinear analysis",
  "url": "https://biblehub.com/text/john/1-1.htm"
 },
 {
  "reference": "John 1:1",
  "language": "Greek",
  "form": "ἦν",
  "lemma": "εἰμί",
  "strongs": "G1510",
  "parse": "Verb, imperfect active indicative, third-person singular",
  "gloss": "was",
  "note": "The imperfect describes past existence in context; grammar alone does not resolve metaphysical questions.",
  "source": "Selected original-language form, manually annotated; cross-check Bible Hub interlinear analysis",
  "url": "https://biblehub.com/text/john/1-1.htm"
 },
 {
  "reference": "John 1:1",
  "language": "Greek",
  "form": "λόγος",
  "lemma": "λόγος",
  "strongs": "G3056",
  "parse": "Noun, nominative masculine singular",
  "gloss": "word",
  "note": "The form occurs multiple times in the verse.",
  "source": "Selected original-language form, manually annotated; cross-check Bible Hub interlinear analysis",
  "url": "https://biblehub.com/text/john/1-1.htm"
 },
 {
  "reference": "John 1:1",
  "language": "Greek",
  "form": "θεόν",
  "lemma": "θεός",
  "strongs": "G2316",
  "parse": "Noun, accusative masculine singular",
  "gloss": "God",
  "note": "Object of πρός in the second clause.",
  "source": "Selected original-language form, manually annotated; cross-check Bible Hub interlinear analysis",
  "url": "https://biblehub.com/text/john/1-1.htm"
 },
 {
  "reference": "John 1:1",
  "language": "Greek",
  "form": "θεὸς",
  "lemma": "θεός",
  "strongs": "G2316",
  "parse": "Noun, nominative masculine singular",
  "gloss": "God",
  "note": "Predicate nominative in the final clause; article absence alone does not determine definiteness.",
  "source": "Selected original-language form, manually annotated; cross-check Bible Hub interlinear analysis",
  "url": "https://biblehub.com/text/john/1-1.htm"
 },
 {
  "reference": "Genesis 1:1",
  "language": "Hebrew",
  "form": "בָּרָא",
  "lemma": "ברא",
  "strongs": "H1254",
  "parse": "Verb, Qal perfect, third-person masculine singular",
  "gloss": "created",
  "note": "Singular verbal form; not a numerical definition of God.",
  "source": "Selected original-language form, manually annotated; cross-check Bible Hub interlinear analysis",
  "url": "https://biblehub.com/text/genesis/1-1.htm"
 },
 {
  "reference": "Genesis 1:1",
  "language": "Hebrew",
  "form": "אֱלֹהִים",
  "lemma": "אלהים",
  "strongs": "H430",
  "parse": "Noun, masculine plural form",
  "gloss": "God / gods",
  "note": "Here the subject is associated with a singular verb. Morphological plurality and referential meaning are different questions.",
  "source": "Selected original-language form, manually annotated; cross-check Bible Hub interlinear analysis",
  "url": "https://biblehub.com/text/genesis/1-1.htm"
 },
 {
  "reference": "Genesis 1:1",
  "language": "Hebrew",
  "form": "בְּרֵאשִׁית",
  "lemma": "ראשית",
  "strongs": "H7225",
  "parse": "Preposition ב + feminine singular noun",
  "gloss": "in beginning",
  "note": "The precise syntactic relationship is debated; the form is not a complete analysis of the opening clause.",
  "source": "Selected original-language form, manually annotated; cross-check Bible Hub interlinear analysis",
  "url": "https://biblehub.com/text/genesis/1-1.htm"
 },
 {
  "reference": "Isaiah 7:14",
  "language": "Hebrew",
  "form": "הָעַלְמָה",
  "lemma": "עלמה",
  "strongs": "H5959",
  "parse": "Definite article + feminine singular noun",
  "gloss": "the young woman",
  "note": "Compare lexical range and the Greek rendering separately.",
  "source": "Selected original-language form, manually annotated; cross-check Bible Hub interlinear analysis",
  "url": "https://biblehub.com/text/isaiah/7-14.htm"
 }
];

const norm=s=>String(s??"").normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().trim();
export function morphologyLookup(reference,word=""){
 const r=norm(reference),w=norm(word);
 return MORPHOLOGY.filter(x=>norm(x.reference)===r&&(!w||[x.form,x.lemma,x.strongs].some(v=>norm(v)===w)));
}
export function morphologyAnswer(input){
 const q=String(input??"").trim().match(/^(?:morphology|parse morphology|grammatical analysis)\s+([1-3]?\s*[A-Za-z][A-Za-z ]*?\s+\d+:\d+)(?:\s*;\s*(.+))?\s*[?]?$/i);
 if(!q)return null;
 const rows=morphologyLookup(q[1],q[2]);
 return {title:"Morphological analysis — "+q[1],lines:rows.length?[...rows.map(r=>r.form+" ("+r.lemma+", "+r.strongs+"): "+r.parse+" — "+r.gloss+". "+r.note),rows[0].source,rows[0].url,"Curated occurrence-level analysis, not an automatic parse of the whole verse or a manuscript-specific annotation."]:["No matching reviewed morphological annotation. Missing records do not establish that the word is absent."]};
}
