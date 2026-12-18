import {validationBenchmark,compareResearchDrafts,reviseEvidence,validateLanguage,correctionDraft,runValidationAudit} from "../engine/reasoning/independentValidation";
import {LANGUAGE_CASES} from "../data/validationCases";
import {biasAnswer,biasCustom,biasTranslations,parseBiasTranslations,runBiasAudit} from "../engine/reasoning/interpretativeBias";
import {corpusLookup,checkCorpusSource,runCorpusAudit} from "../engine/reasoning/scholarlyCorpus";
import {emptyScholarlyPack,scholarlyPackView,discoverRegistrySource,refreshScholarlyDOI,reconcileScholarlyMetadata,approveScholarlyAnnotation,rollbackScholarlyPack,withdrawScholarlyAnnotation,holdScholarlyDOI,lookupScholarlyEvidence,auditScholarlyPack,runScholarlyAudit} from "../engine/reasoning/scholarlyLearning";
import {conversationalAnswer,createConversationSession} from "../engine/reasoning/conversationalResearch";
import {discoverTheologicalSources,reviewTheologicalSource} from "../engine/reasoning/theologicalSourceReview";
import {runPhase12UAudit} from "../engine/reasoning/phase12uAudit";
import {integratedAnswer,runPhase12TAudit} from "../engine/reasoning/integratedAnswer";
import {adaptiveAnswer,createAdaptiveSession,runPhase12SAudit} from "../engine/reasoning/adaptiveResearch";
import {epistemicAnswer,runPhase12RAudit} from "../engine/reasoning/epistemicEvaluation";
import {contextInferenceAnswer,runPhase12QAudit} from "../engine/reasoning/contextInference";
import {scripturalArgumentAnswer,runPhase12PAudit} from "../engine/reasoning/scripturalArgument";
import {dynamicResearchAnswer,runPhase12OAudit} from "../engine/reasoning/dynamicResearch";
import {researchDossierAnswer,createResearchSession,runPhase12NAudit} from "../engine/reasoning/researchDossier";
import {theologyAnswer,runPhase12MAudit} from "../engine/reasoning/theologicalInvestigation";
import {hermeneuticAnswer,runPhase12LAudit} from "../engine/reasoning/hermeneuticInvestigation";
import {intertextAnswer,runPhase12KAudit} from "../engine/reasoning/intertextInvestigation";
import {discourseAnswer,runPhase12JAudit} from "../engine/reasoning/discourseInvestigation";
import {semanticAnswer,runPhase12IAudit} from "../engine/reasoning/semanticInvestigation";
import {advancedAnswer,runPhase12HAudit} from "../engine/reasoning/advancedInvestigation";
import {crossStudyAnswer,runCrossAudit} from "../engine/reasoning/crossStudy";
import {CROSS_STUDIES} from "../data/crossStudies";
import {HISTORICAL_EVIDENCE} from "../data/historicalEvidence";
import {historicalEvidenceAnswer,runHistoricalAudit} from "../engine/reasoning/historicalEvidence";
import { SharpEngine } from "../engine";
import {ARCHAEOLOGY,TEXTUAL_STUDIES,MANUSCRIPTS} from "../data/historicalIntelligence";
import {manuscriptAnswer} from "../engine/reasoning/manuscript";
import {sourceComparison} from "../engine/reasoning/sourceComparison";
import {corpusAnswer} from "../engine/reasoning/corpusMorphology";
import {cntrAnswer} from "../engine/reasoning/cntrCorpus";
import {lxxAnswer} from "../engine/reasoning/lxxCorpus";
import {extraTextAnswer} from "../engine/reasoning/extraTexts";
import {morphologyAnswer} from "../engine/reasoning/morphology";
import {transcriptionAnswer} from "../engine/reasoning/transcriptionLab";
import {coverageAnswer,researchCoverage,canonNote} from "../engine/reasoning/manuscriptCoverage";
import {runPhase12FAudit} from "../engine/reasoning/phase12fAudit";
import {loadGenealogyCatalog,lookupGenealogy} from "../engine/genealogyCatalog";
import {runLanguageBenchmark} from "../engine/reasoning/languageBenchmark";
import {evaluateEnglishArgument,formatEnglishArgument} from "../engine/reasoning/englishArgument";
import {getInterlinearVerse} from "../../../services/assistant/retrieval/interlinearProvider";
import { researchGraph } from "../engine/researchGraph";
import { parseReferences, CANON } from "../engine/retrieval/references";
import { loadBible, installed, getIndex, saveIndex } from "../adapters/storage";
import { INDEX_VERSION } from "../engine/retrieval";
import { makeLexicon } from "../adapters/lexicon";
import { STUDY_DIAGNOSTICS } from "../adapters/knowledge";
import { FACTS, CONTEXTS } from "../data/reasoningFacts";
import { COMPARISONS, CONDITIONALS } from "../data/reasoningStudies";
import { CLAIM_CASES, POSITION_STUDIES } from "../data/claimStudies";
import { IDENTITIES } from "../data/identityStudies";
import { alignmentCount } from "../engine/reasoning/lexical";
type InterlinearWord = { original: string; english: string; strongs: string | null; wordOrder: number; sourceOrder?: number };
type InterlinearVerse = { reference: string; book: string; chapter: number; verse: number; language: string; words: InterlinearWord[] };
function isInterlinearVerse(value: unknown): value is InterlinearVerse {
  if (!value || typeof value !== "object") return false;
  const v = value as Partial<InterlinearVerse>;
  return typeof v.reference === "string" && typeof v.book === "string" &&
    typeof v.chapter === "number" && Number.isInteger(v.chapter) &&
    typeof v.verse === "number" && Number.isInteger(v.verse) &&
    typeof v.language === "string" && Array.isArray(v.words) && v.words.length > 0 &&
    v.words.every(w => w && typeof w.original === "string" && typeof w.english === "string" &&
      (w.strongs === null || typeof w.strongs === "string") && Number.isInteger(w.wordOrder));
}
let engine: SharpEngine | null = null;
const researchSession=createResearchSession();
const adaptiveSession=createAdaptiveSession();
const conversationSession=createConversationSession();
let scholarlyPack:{schema:number;events:any[]}=emptyScholarlyPack();
const scholarlyCandidates=new Map();
const scholarlyDate=()=>new Date().toISOString().slice(0,10);
const rememberScholarly=(c:any)=>{scholarlyCandidates.delete(c.doi);scholarlyCandidates.set(c.doi,c);if(scholarlyCandidates.size>100)scholarlyCandidates.delete(scholarlyCandidates.keys().next().value);};
const scholarlyState=()=>({pack:scholarlyPack,view:scholarlyPackView(scholarlyPack)});
let theologicalCandidates: Awaited<ReturnType<typeof discoverTheologicalSources>>=[];
const send = (requestId: number, ok: boolean, data?: unknown, error?: string) =>
  globalThis.postMessage({ requestId, ok, data, error });
let chain = Promise.resolve();
globalThis.onmessage = (event: MessageEvent) => {
  const { requestId, action, payload = {} } = event.data;
  chain = chain.then(async () => {
    try {
      if (action === "status") {
        const translations = await Promise.all(
          ["KJV", "ASV", "WEB", "YLT"].map(async (translation) => ({
            translation,
            installed: await installed(translation),
          })),
        );
        send(requestId, true, { translations, diagnostics: [
          "SHARP 3.0 local reasoning pack: "+FACTS.length+" source-linked fact records, "+CONTEXTS.length+" passage contexts, "+COMPARISONS.length+" comparison studies, "+CONDITIONALS.length+" conditional studies, "+CLAIM_CASES.length+" claim investigations, "+POSITION_STUDIES.length+" competing-reading studies, "+IDENTITIES.length+" identity comparisons and "+alignmentCount+" selected lexical alignments.",
          ...STUDY_DIAGNOSTICS
        ] });
        return;
      }
      if (action === "initialize") {
        researchSession.clear();adaptiveSession.clear();conversationSession.clear();
        const bible = await loadBible(
          String(payload.translation),
          payload.download === true,
        );
        const key = `${INDEX_VERSION}:${bible.translation}:${bible.version}`;
        const cached = await getIndex(key);
        const start = performance.now();
        engine = new SharpEngine(bible, cached);
        const persistent =
          !!cached || (await saveIndex(key, engine.retrieval.serialize()));
        send(requestId, true, {
          translation: bible.translation,
          verses: bible.verses.length,
          cached: !!cached,
          persistent,
          initializationMs: performance.now() - start,
          indexBytes: cached?.length || engine.retrieval.serialize().length,
        });
        return;
      }
      if (action === "reasoningBenchmark") {send(requestId,true,{reasoningBenchmark:runLanguageBenchmark()});return;}
      if (action === "genealogyCatalogSearch") {if(payload.unlocked!==true)throw Error("Open the unlocked Bloodlines resource first.");const catalog=await loadGenealogyCatalog();send(requestId,true,{genealogy:{rows:lookupGenealogy(catalog.rows,String(payload.query||"").slice(0,120)),total:catalog.rows.length,failed:catalog.failed}});return;}
      if (action === "manuscriptCoverage") {send(requestId,true,{manuscriptCoverage:researchCoverage()});return;}
      if (action === "manuscriptAudit") {send(requestId,true,{manuscriptAudit:runPhase12FAudit()});return;}
      if(action==="phase12YAudit"){send(requestId,true,{validation:runValidationAudit()});return;}
      if(action==="phase12XAudit"){send(requestId,true,{phase12XAudit:runBiasAudit()});return;}
      if(action==="phase12WAudit"){send(requestId,true,{phase12WAudit:runCorpusAudit()});return;}
      if(action==="scholarlyCorpusCheck"){send(requestId,true,{corpusCheck:await checkCorpusSource(payload.id)});return;}
      if(action==="phase12VAudit"){send(requestId,true,{phase12VAudit:runScholarlyAudit()});return;}
      if(action==="scholarlyRestore"){scholarlyPackView(payload.pack);scholarlyPack=payload.pack;send(requestId,true,scholarlyState());return;}
      if(action==="scholarlyState"){send(requestId,true,scholarlyState());return;}
      if(action==="scholarlyScan"){const d=await discoverRegistrySource(payload.id,{today:scholarlyDate(),...(payload.since?{since:payload.since}:{})});for(const c of d.candidates){rememberScholarly(c);scholarlyPack=reconcileScholarlyMetadata(scholarlyPack,c,scholarlyDate());}send(requestId,true,{...scholarlyState(),discovery:d});return;}
      if(action==="scholarlyRefresh"){const c=await refreshScholarlyDOI(payload.doi,{today:scholarlyDate()});rememberScholarly(c);scholarlyPack=reconcileScholarlyMetadata(scholarlyPack,c,scholarlyDate());send(requestId,true,{...scholarlyState(),candidate:c});return;}
      if(action==="scholarlyRollback"){scholarlyPack=rollbackScholarlyPack(scholarlyPack,Number(payload.target),scholarlyDate());send(requestId,true,scholarlyState());return;}
      if(action==="scholarlyWithdraw"){scholarlyPack=withdrawScholarlyAnnotation(scholarlyPack,payload.key,scholarlyDate());send(requestId,true,scholarlyState());return;}
      if(action==="scholarlyHold"){scholarlyPack=holdScholarlyDOI(scholarlyPack,payload.doi,payload.reason,scholarlyDate());send(requestId,true,scholarlyState());return;}
      if(action==="phase12UAudit"){send(requestId,true,{phase12UAudit:runPhase12UAudit()});return;}
      if(action==="theologicalSourceSearch"){theologicalCandidates=[];theologicalCandidates=await discoverTheologicalSources(payload.topic,{fromYear:payload.fromYear||""});send(requestId,true,{candidates:theologicalCandidates});return;}
      if(action==="phase12TAudit"){send(requestId,true,{phase12TAudit:runPhase12TAudit()});return;}
      if(action==="phase12SAudit"){send(requestId,true,{phase12SAudit:runPhase12SAudit()});return;}
      if(action==="phase12RAudit"){send(requestId,true,{phase12RAudit:runPhase12RAudit()});return;}
      if(action==="phase12QAudit"){send(requestId,true,{phase12QAudit:runPhase12QAudit()});return;}
      if(action==="phase12PAudit"){send(requestId,true,{phase12PAudit:runPhase12PAudit()});return;}
      if(action==="phase12OAudit"){send(requestId,true,{phase12OAudit:runPhase12OAudit()});return;}
      if(action==="phase12NAudit"){send(requestId,true,{phase12NAudit:runPhase12NAudit()});return;}
      if(action==="phase12MAudit"){send(requestId,true,{phase12MAudit:runPhase12MAudit()});return;}
      if(action==="phase12LAudit"){send(requestId,true,{phase12LAudit:runPhase12LAudit()});return;}
      if(action==="phase12KAudit"){send(requestId,true,{phase12KAudit:runPhase12KAudit()});return;}
      if(action==="phase12JAudit"){send(requestId,true,{phase12JAudit:runPhase12JAudit()});return;}
      if(action==="phase12IAudit"){send(requestId,true,{phase12IAudit:runPhase12IAudit()});return;}
      if(action==="phase12HAudit"){send(requestId,true,{phase12HAudit:runPhase12HAudit()});return;}
      if(action==="crossStudyCatalog"){send(requestId,true,{crossStudies:CROSS_STUDIES.map(s=>({id:s.id,title:s.title,focus:s.focus}))});return;}
      if(action==="crossStudyAudit"){send(requestId,true,{crossAudit:runCrossAudit()});return;}
      if(action==="historicalEvidenceCatalog"){send(requestId,true,{historicalEvidence:HISTORICAL_EVIDENCE});return;}
      if(action==="historicalEvidenceAudit"){send(requestId,true,{historicalEvidenceAudit:runHistoricalAudit()});return;}
      if (action === "historicalStudyCatalog") {send(requestId,true,{historicalStudies:[...ARCHAEOLOGY,...TEXTUAL_STUDIES,...MANUSCRIPTS]});return;}
      if (action === "researchGraphStats") { send(requestId,true,researchGraph().counts); return; }
      if (!engine)
        throw Error(
          "Install and open a local Bible pack before asking a question.",
        );
      if (action === "researchGraphSearch" || action === "researchGraphPath" || action === "researchGraphBenchmark") {
        const graph=researchGraph(), bible=engine.retrieval.bible;
        // Coverage is a retrieval check only, never a declaration that a source entails the edge.
        const decorate=(e: any)=>({...e,coverage:e.refs.every((r:string)=>{const refs=parseReferences(r);return refs.length>0&&refs.every(p=>bible.get(p).length>0);})?"reference retrieved (not full range validation)":"some references unavailable"});
        if(action==="researchGraphSearch"){const groups=graph.find(String(payload.query||"").slice(0,160),6).map((node:any)=>({node,edges:graph.neighborhood(node.id,12).map(decorate)}));send(requestId,true,{groups});return;}
        if(action==="researchGraphPath"){const relation=String(payload.relation||"parent"),scope=relation==="lineage"?"Matthew's genealogy":relation==="before"?"narrative order":"biblical narrative";const path=graph.path(String(payload.from||"").slice(0,120),String(payload.to||"").slice(0,120),relation,scope).map(decorate);send(requestId,true,{path});return;}
        send(requestId,true,{benchmark:graph.benchmark()});return;
      }
      if (action === "validateCitations") {
        const bible = engine.retrieval.bible;
        const refs: string[] = Array.isArray(payload.references) ? payload.references.slice(0, 16).map((x: unknown) => String(x).slice(0, 160)) : [];
        const rows = refs.map(input => {
          const match = input.trim().replace(/[–—]/g, "-").match(/^([1-3]?\s*[A-Za-z][A-Za-z ]*?)\s+(\d+):(\d+)(?:\s*-\s*(\d+))?$/);
          const book = match ? [...CANON].find(b => b.toLowerCase() === match[1].trim().toLowerCase() || (b === "Psalms" && match[1].trim().toLowerCase() === "psalm")) : undefined;
          if (!match || !book) return {input, status:"unsupported format or book",detail:"Use a canonical book name, verse or same-chapter range."};
          const ch=Number(match[2]), first=Number(match[3]), last=Number(match[4]||match[3]);
          if(ch<1||first<1||last<first||last-first>150) return {input,status:"invalid range",detail:"Check the verse boundaries."};
          // Resolve each requested verse independently; do not accept a parser-truncated range.
          let found=0;
          for(let v=first;v<=last;v++){
            const parsed=parseReferences(book+" "+ch+":"+v);
            if(parsed.length===1&&parsed[0].book===book&&parsed[0].chapter===ch&&parsed[0].verse===v&&bible.get(parsed[0]).length)found++;
          }
          return {input,status:found===last-first+1?"available":found?"partial coverage":"not found",detail:found+"/"+(last-first+1)+" requested verses found in the installed edition."};
        });
        send(requestId,true,{translation:bible.translation,rows});
        return;
      }
      if(action==="validationBenchmark"||action==="validationScholarship"||action==="validationRevision"||action==="validationCorrection"||action==="validationLanguage"){
        const bible=engine.retrieval.bible;
        let result:any;
        if(action==="validationBenchmark")result=validationBenchmark(bible,parseReferences);
        else if(action==="validationScholarship")result=compareResearchDrafts(String(payload.reference||"").slice(0,100),payload.ids,bible,parseReferences);
        else if(action==="validationRevision")result=reviseEvidence(payload,bible,parseReferences);
        else if(action==="validationCorrection")result=correctionDraft(payload.input,payload.revision,bible,parseReferences);
        else{
          const c=LANGUAGE_CASES.find(x=>x.id===payload.id);
          if(!c)throw Error("Unknown language case.");
          const response=await fetch((process.env.PUBLIC_URL||"")+"/sharp-corpus/"+c.book,{credentials:"omit",redirect:"error"});
          if(!response.ok)throw Error("Bundled source unavailable.");
          result=validateLanguage(c.id,await response.text(),bible,parseReferences);
        }
        send(requestId,true,{validation:result});return;
      }
      if(action==="biasCustom"){const result=biasCustom(payload,engine.retrieval.bible,parseReferences);send(requestId,true,{id:"bias-"+Date.now(),...result,diagnostics:{localOnly:true}});return;}
      if(action==="answer"&&/^bias(?:\s|$)/i.test(String(payload.question||"").trim())){
        const question=String(payload.question||"").trim();
        const pair=parseBiasTranslations(question,parseReferences);
        let result:any;
        if(pair){
          const left=pair.left===engine.retrieval.bible.translation?engine.retrieval.bible:await loadBible(pair.left,false);
          const right=pair.right===engine.retrieval.bible.translation?engine.retrieval.bible:await loadBible(pair.right,false);
          result=biasTranslations(pair.ref,left,right,parseReferences);
        }else result=biasAnswer(question,engine.retrieval.bible,parseReferences);
        researchSession.clear();adaptiveSession.clear();conversationSession.clear();
        send(requestId,true,{id:"bias-"+Date.now(),...result,diagnostics:{localOnly:true}});return;
      }
      if(action==="scholarlyCorpusLookup"){send(requestId,true,{corpusEvidence:corpusLookup(String(payload.reference||""),engine.retrieval.bible,parseReferences)});return;}
      if(action==="answer"&&/^scholarly corpus(?:\s|$)/i.test(String(payload.question||"").trim())){const reference=String(payload.question||"").trim().replace(/^scholarly corpus\s*/i,"");const result:any=corpusLookup(reference,engine.retrieval.bible,parseReferences);const text=[result.status,...result.notes.map((n:any)=>n.statement+" — "+n.author+" ("+n.year+"), "+n.title+", "+n.locator+". "+n.url+". "+n.rights+". Review: "+n.question+" Alternative: "+n.alternative+" Limitation: "+n.limitation),...result.withheld.map((n:any)=>"Withheld "+n.id+": "+n.reason),result.qualification].join("\n\n");send(requestId,true,{id:"corpus-"+Date.now(),text,citations:result.citations,diagnostics:{localOnly:true}});return;}
      if(action==="scholarlyApprove"){const candidate=scholarlyCandidates.get(payload.doi);scholarlyPack=approveScholarlyAnnotation(scholarlyPack,candidate,payload.input,payload.details,engine.retrieval.bible,parseReferences,scholarlyDate());send(requestId,true,scholarlyState());return;}
      if(action==="scholarlyReviewAudit"){send(requestId,true,{reviewAudit:auditScholarlyPack(scholarlyPack,engine.retrieval.bible,parseReferences,scholarlyDate())});return;}
      if(action==="scholarlyLookup"){send(requestId,true,{scholarlyEvidence:lookupScholarlyEvidence(scholarlyPack,String(payload.reference||""),engine.retrieval.bible,parseReferences,scholarlyDate())});return;}
      if(action==="answer"&&/^scholarly evidence(?:\s|$)/i.test(String(payload.question||"").trim())){const reference=String(payload.question||"").trim().replace(/^scholarly evidence\s*/i,"");const evidence:{status:string;notes:Array<{statement:string;source:{title:string;url:string};locator:string;method:string;alternative:string;counterevidence:string;flags:Array<{message:string}>}>;withheld:Array<{doi:string;reason:string}>;citations:unknown[];qualification:string}=lookupScholarlyEvidence(scholarlyPack,reference,engine.retrieval.bible,parseReferences,scholarlyDate());const text=[evidence.status,...evidence.notes.map(n=>n.statement+" — "+n.source.title+" ("+n.source.url+"), "+n.locator+". Method: "+n.method+". Alternative: "+n.alternative+". Counterevidence: "+n.counterevidence+". "+n.flags.map(f=>f.message).join(" ")),...evidence.withheld.map(n=>"Withheld "+n.doi+": "+n.reason),evidence.qualification].join("\n\n");send(requestId,true,{id:"scholarly-"+Date.now(),text,citations:evidence.citations,scholarlyEvidence:evidence,diagnostics:{localOnly:true}});return;}
      if(action==="theologicalSourceReview"){send(requestId,true,{sourceReview:reviewTheologicalSource(theologicalCandidates.find(c=>c.doi===payload.candidate?.doi),payload.input,engine.retrieval.bible,parseReferences)});return;}
      if(action==="answer"){const conversation=conversationalAnswer(String(payload.question||""),engine.retrieval.bible,parseReferences,conversationSession);if(conversation){researchSession.clear();adaptiveSession.clear();send(requestId,true,{id:"conversation-"+Date.now(),...conversation,diagnostics:{localOnly:true}});return;}}
      if(action==="answer"){const integrated=integratedAnswer(String(payload.question||""),engine.retrieval.bible,parseReferences);if(integrated){researchSession.clear();adaptiveSession.clear();send(requestId,true,{id:"integrated-answer-"+Date.now(),...integrated,diagnostics:{localOnly:true}});return;}}
      if(action==="answer"){const adaptive=adaptiveAnswer(String(payload.question||""),engine.retrieval.bible,parseReferences,adaptiveSession);if(adaptive){researchSession.clear();send(requestId,true,{id:"adaptive-research-"+Date.now(),...adaptive,diagnostics:{localOnly:true}});return;}adaptiveSession.clear();}
      if(action==="answer"){const epistemic=epistemicAnswer(String(payload.question||""),engine.retrieval.bible,parseReferences);if(epistemic){researchSession.clear();send(requestId,true,{id:"epistemic-evaluation-"+Date.now(),...epistemic,diagnostics:{localOnly:true}});return;}}
      if(action==="answer"){const context=contextInferenceAnswer(String(payload.question||""),engine.retrieval.bible,parseReferences);if(context){researchSession.clear();send(requestId,true,{id:"context-inference-"+Date.now(),...context,diagnostics:{localOnly:true}});return;}}
      if(action==="answer"){const argument=scripturalArgumentAnswer(String(payload.question||""),engine.retrieval.bible,parseReferences);if(argument){researchSession.clear();send(requestId,true,{id:"scriptural-argument-"+Date.now(),...argument,diagnostics:{localOnly:true}});return;}}
      if(action==="answer"){const dynamic=dynamicResearchAnswer(String(payload.question||""),engine.retrieval.bible,parseReferences);if(dynamic){researchSession.clear();send(requestId,true,{id:"dynamic-research-"+Date.now(),...dynamic,diagnostics:{localOnly:true}});return;}}
      if(action==="answer"){const dossier=researchDossierAnswer(String(payload.question||""),engine.retrieval.bible,parseReferences,researchSession);if(dossier){send(requestId,true,{id:"research-dossier-"+Date.now(),...dossier,diagnostics:{localOnly:true}});return;}researchSession.clear();}
      if(action==="answer"){const theology=theologyAnswer(String(payload.question||""),engine.retrieval.bible,parseReferences);if(theology){send(requestId,true,{id:"theology-study-"+Date.now(),...theology,diagnostics:{localOnly:true}});return;}}
      if(action==="answer"){const hermeneutic=hermeneuticAnswer(String(payload.question||""),engine.retrieval.bible,parseReferences);if(hermeneutic){send(requestId,true,{id:"hermeneutic-study-"+Date.now(),...hermeneutic,diagnostics:{localOnly:true}});return;}}
      if(action==="answer"){const intertext=intertextAnswer(String(payload.question||""),engine.retrieval.bible,parseReferences);if(intertext){send(requestId,true,{id:"intertext-study-"+Date.now(),...intertext,diagnostics:{localOnly:true}});return;}}
      if(action==="answer"){const discourse=discourseAnswer(String(payload.question||""),engine.retrieval.bible,parseReferences);if(discourse){send(requestId,true,{id:"discourse-study-"+Date.now(),...discourse,diagnostics:{localOnly:true}});return;}}
      if(action==="answer"){const semantic=semanticAnswer(String(payload.question||""),engine.retrieval.bible,parseReferences);if(semantic){send(requestId,true,{id:"semantic-study-"+Date.now(),...semantic,diagnostics:{localOnly:true}});return;}}
      if(action==="answer"){const advanced=advancedAnswer(String(payload.question||""),engine.retrieval.bible,parseReferences);if(advanced){send(requestId,true,{id:"advanced-study-"+Date.now(),...advanced,diagnostics:{localOnly:true}});return;}}
      if(action==="answer"){const cross=crossStudyAnswer(String(payload.question||""),engine.retrieval.bible,parseReferences);if(cross){send(requestId,true,{id:"cross-study-"+Date.now(),...cross,diagnostics:{localOnly:true}});return;}}
      if(action==="answer"){const input=String(payload.question||"");const comparison=await cntrAnswer(input)||await lxxAnswer(input)||await extraTextAnswer(input)||await corpusAnswer(input)||sourceComparison(input)||morphologyAnswer(input)||transcriptionAnswer(input)||coverageAnswer(input)||canonNote(input);if(comparison){send(requestId,true,{id:"source-"+Date.now(),text:[comparison.title,...comparison.lines].join("\n\n"),citations:[],suggestions:["Morphology John 10:30","Manuscript coverage","Compare LXX and MT Genesis 4:8"],diagnostics:{localOnly:true}});return;}}
      if(action==="answer"){const historical=historicalEvidenceAnswer(String(payload.question||""),engine.retrieval.bible,parseReferences);if(historical){send(requestId,true,{id:"historical-evidence-"+Date.now(),...historical,diagnostics:{localOnly:true}});return;}}
      if(action==="answer"){const study=manuscriptAnswer(String(payload.question||""),engine.retrieval.bible,parseReferences);if(study){send(requestId,true,{id:"historical-"+Date.now(),...study,diagnostics:{localOnly:true}});return;}}
      if (action === "interlinearLookup" || action === "answer" && /^(?:show\s+)?interlinear\s+/i.test(String(payload.question||"").trim())) {
        const input=String(action==="answer"?String(payload.question||"").trim().replace(/^(?:show\s+)?interlinear\s+/i,""):payload.reference||"").trim();
        if(!/^[1-3]?\s*[A-Za-z][A-Za-z ]*?\s+\d+:\d+$/.test(input))throw Error("Enter one verse, such as John 1:1.");
        const parsed=parseReferences(input);if(parsed.length!==1||!parsed[0].verse||parsed[0].endChapter)throw Error("Invalid or unsupported verse.");
        const p=parsed[0],bible=engine.retrieval.bible,citations=bible.get(p).filter(v=>bible.validate(v));
        if(citations.length!==1)throw Error("Verse unavailable in the selected installed edition.");
        const verseNumber=p.verse;
        if(typeof verseNumber!=="number"||!Number.isInteger(verseNumber)||verseNumber<1)throw Error("Invalid verse number.");
        const interlinear: unknown=await getInterlinearVerse(p.book,p.chapter,verseNumber);
        if(!isInterlinearVerse(interlinear)||interlinear.chapter!==p.chapter||interlinear.verse!==verseNumber||interlinear.book!==p.book)throw Error("Interlinear source unavailable or mismatched for this verse; no alignment was invented.");
        const data={...interlinear,translation:bible.translation,source:"Bundled interlinear_bibledata dataset; original-language token links, not a manuscript collation",notes:"Tokens preserve source array order. Strong’s links are dataset annotations, not independent morphological verification or alignment to the selected English edition."};
        if(action==="answer"){send(requestId,true,{id:"interlinear-"+Date.now(),text:data.reference+" · "+data.language+"\n"+data.words.map(w=>w.original+" — "+(w.strongs||"unassigned")+" — "+w.english).join("\n")+"\n"+data.notes,citations,suggestions:["Explain "+data.reference],diagnostics:{localOnly:true}});}
        else send(requestId,true,{interlinear:data});return;
      }
      if(action==="answer"){
        const question=String(payload.question||"").trim();
        if(/^(?:evaluate|check|test) (?:this |the )?argument:/i.test(question)){
          const suggestion="Evaluate argument: If a person repents, then a person turns; a person repents; therefore a person turns";
          let answer:string;
          try{const result=evaluateEnglishArgument(question);if(!result)throw Error("Use an explicit argument.");answer=formatEnglishArgument(result);}
          catch(error){answer=error instanceof Error?error.message:"Invalid argument.";}
          send(requestId,true,{id:"logic-"+Date.now(),text:answer,citations:[],suggestions:[suggestion,"Evaluate argument: A -> B; A; therefore B"],diagnostics:{localOnly:true}});return;
        }
      }
      if (action === "answer") {
        send(
          requestId,
          true,
          engine.answer(String(payload.question || ""), payload.depth),
        );
        return;
      }
      if (action === "reset") {
        researchSession.clear();
        engine.reset();
        send(requestId, true, { cleared: true });
        return;
      }
      if (action === "translation") {
        const bible = await loadBible(
          String(payload.translation),
          payload.download === true,
        );
        engine.translations.set(bible.translation, bible);
        send(requestId, true, { translation: bible.translation });
        return;
      }
      if (action === "lexicon") {
        const [greek, hebrew] = await Promise.all([
          import(
            "../../../data/strongs-master/strongs-master/greek/strongs-greek-dictionary"
          ),
          import(
            "../../../data/strongs-master/strongs-master/hebrew/strongs-hebrew-dictionary"
          ),
        ]);
        engine.lexicon = makeLexicon(
          greek.default || greek,
          hebrew.default || hebrew,
        );
        send(requestId, true, { available: true });
        return;
      }
      throw Error("Unsupported local worker command.");
    } catch (error) {
      send(
        requestId,
        false,
        undefined,
        error instanceof Error ? error.message : "Local search failed.",
      );
    }
  });
};
export {};

