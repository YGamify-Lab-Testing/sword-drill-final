import {ethiopianCanonAnswer} from "./ethiopianCanon";
import {corpusCatalog} from "./corpusMorphology";
import cntrManifest from "../../data/cntrCoverage.json";
import lxxManifest from "../../data/lxxCoverage.json";
import corpusCounts from "../../data/corpusCoverage.json";
import {PARALLEL_EXCERPTS,DSS_READINGS,GREEK_WITNESSES} from "../../data/phase12fSources";
import {MORPHOLOGY} from "./morphology";
import {MANUSCRIPTS,TEXTUAL_STUDIES} from "../../data/historicalIntelligence";
export function researchCoverage(){
 const unique=a=>[...new Set(a)];
 const corpus=corpusCatalog();
 return {parallelPassages:unique(PARALLEL_EXCERPTS.map(r=>r.reference)),scrollPassages:unique(DSS_READINGS.map(r=>r.reference)),greekPassages:unique(GREEK_WITNESSES.map(r=>r.reference)),greekWitnessNames:unique(GREEK_WITNESSES.map(r=>r.witness)),witnessHandRecords:GREEK_WITNESSES.length,morphologyPassages:unique(MORPHOLOGY.map(r=>r.reference)),morphologyRecords:MORPHOLOGY.length,variantStudies:TEXTUAL_STUDIES.length,profiles:MANUSCRIPTS.map(r=>({name:r.title,date:r.date,source:r.url})),completeTranscriptions:0,corpusBooks:corpus.length,bundledCorpusBooks:corpusCounts.length,bundledCorpusVerses:corpusCounts.reduce((n,r)=>n+r.verses,0),bundledCorpusParsedWords:corpusCounts.reduce((n,r)=>n+r.words,0),canonProfiles:4,extraTextBooks:6,cntrWitnesses:cntrManifest.witnesses.length,cntrRows:cntrManifest.witnesses.reduce((n,w)=>n+w.rows,0),lxxBooks:lxxManifest.books.length,lxxVerses:lxxManifest.books.reduce((n,b)=>n+b.verses,0),lxxTagged:lxxManifest.books.reduce((n,b)=>n+b.tagged,0),irregularCorpusRows:corpusCounts.reduce((n,r)=>n+r.irregular,0),qualification:"Coverage describes installed research records, not historical manuscript survival or the canon of any community. CNTR New Testament witness files are separate; no complete all-content codex transcription is claimed."};
}
export function coverageAnswer(input){
 if(!/^(?:manuscript coverage|canon coverage|textual research coverage)[?.!]*$/i.test(String(input??"").trim()))return null;
 const c=researchCoverage();
 return {title:"Installed manuscript research coverage",lines:["MT/LXX excerpts: "+c.parallelPassages.join("; "),"Qumran reported readings: "+c.scrollPassages.join("; "),"Greek witness comparisons: "+c.greekPassages.join("; ")+"; "+c.greekWitnessNames.length+" named manuscripts and "+c.witnessHandRecords+" hand-specific records.","Morphological annotations: "+c.morphologyRecords+" across "+c.morphologyPassages.length+" verses.","Textual variant summaries: "+c.variantStudies,"Provenance profiles: "+c.profiles.map(r=>r.name).join("; "),"Complete manuscript transcriptions: "+c.completeTranscriptions,"CNTR New Testament witness files: "+c.cntrWitnesses+"; "+c.cntrRows+" source rows. Raw MES notation retained.","Complete edition books bundled: "+c.bundledCorpusBooks+" ("+c.bundledCorpusVerses+" source rows; "+c.bundledCorpusParsedWords+" parsed tokens). Source catalog: "+c.corpusBooks+" books; all 66 are bundled and loaded locally by book.","Bundled LXX books: "+c.lxxBooks+"; "+c.lxxVerses+" verse labels; "+c.lxxTagged+" source morphology tags.","Ethiopian canon: indexed 81 grouped entries; historical English Jubilees and 1 Enoch copies bundled separately; Enoch 44 is supplied as an unnumbered chapter from a separately identified public-domain edition. Historical English Tobit, Judith, Wisdom of Solomon and Sirach are also available. These are not Ge'ez editions. Full Ethiopian canon text not installed.",c.qualification,"The app's installed English canon or translation is not a reconstruction of Sinaiticus, the Septuagint or an Ethiopian canon."]};
}

const CANON_NOTES=[
 {name:"Catholic",aliases:["catholic","roman catholic"],kind:"community canon",note:"The USCCB lists 46 Old Testament and 27 New Testament books. Tobit, Judith, Wisdom, Sirach, Baruch, 1 and 2 Maccabees and additions to Esther and Daniel distinguish this collection from many Protestant editions.",url:"https://www.usccb.org/offices/new-american-bible/books-bible"},
 {name:"Protestant",aliases:["protestant","66-book"],kind:"common modern community collection",note:"The common 66-book Protestant collection comprises 39 Old Testament and 27 New Testament books. Historical editions may print additional books in an Apocrypha section.",url:"https://www.usccb.org/offices/new-american-bible/do-translations-matter"},
 {name:"Codex Sinaiticus",aliases:["codex sinaiticus","sinaiticus"],kind:"surviving manuscript contents",note:"The extant codex contains the New Testament, Barnabas and portions of the Shepherd of Hermas. Much of the opening Old Testament material is lost. Physical inclusion does not by itself establish a universal community canon.",url:"https://www.codexsinaiticus.org/en/codex/content.aspx"}
];
export function canonNote(input){
 const ethiopian=ethiopianCanonAnswer(input);if(ethiopian)return ethiopian;
 const q=String(input??"").trim().replace(/[?.!]+$/,"").match(/^(?:canon profile|manuscript contents)\s+(.+)$/i);
 if(!q)return null;
 const r=CANON_NOTES.find(x=>x.aliases.includes(q[1].toLowerCase()));
 return r?{title:r.name+" — "+r.kind,lines:[r.note,r.url,"This is a collection or contents description, not a ruling about inspiration or a complete local transcription."]}:{title:"No reviewed canon profile",lines:["No matching reviewed collection profile is installed. No canon membership was inferred."]};
}
