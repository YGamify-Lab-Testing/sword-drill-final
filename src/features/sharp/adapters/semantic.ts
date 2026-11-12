import { SemanticRetriever } from "../types";

/** Explicitly unavailable: lexical retrieval remains fully functional without a model. */
export const localSemanticRetriever: SemanticRetriever = {
  available: false,
  modelId: null,
  storageBytes: 0,
  async search() {
    return [];
  },
};
export const SEMANTIC_DIAGNOSTIC =
  "No reviewed local embedding model or verse-vector pack is installed. Semantic search is unavailable; BM25+, fuzzy matching, synonyms and exact reference retrieval remain active. No remote inference fallback is permitted.";
