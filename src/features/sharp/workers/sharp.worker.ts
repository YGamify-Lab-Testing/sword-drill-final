import { SharpEngine } from "../engine";
import { parseReferences, CANON } from "../engine/retrieval/references";
import { loadBible, installed, getIndex, saveIndex } from "../adapters/storage";
import { INDEX_VERSION } from "../engine/retrieval";
import { makeLexicon } from "../adapters/lexicon";
import { STUDY_DIAGNOSTICS } from "../adapters/knowledge";
import { FACTS, CONTEXTS } from "../data/reasoningFacts";
import { COMPARISONS, CONDITIONALS } from "../data/reasoningStudies";
import { alignmentCount } from "../engine/reasoning/lexical";
let engine: SharpEngine | null = null;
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
          "SHARP 3.0 local reasoning pack: "+FACTS.length+" source-linked fact records, "+CONTEXTS.length+" passage contexts, "+COMPARISONS.length+" comparison studies, "+CONDITIONALS.length+" conditional studies and "+alignmentCount+" selected lexical alignments.",
          ...STUDY_DIAGNOSTICS
        ] });
        return;
      }
      if (action === "initialize") {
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
      if (!engine)
        throw Error(
          "Install and open a local Bible pack before asking a question.",
        );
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
      if (action === "answer") {
        send(
          requestId,
          true,
          engine.answer(String(payload.question || ""), payload.depth),
        );
        return;
      }
      if (action === "reset") {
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
