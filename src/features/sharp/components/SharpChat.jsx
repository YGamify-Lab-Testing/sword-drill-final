import React, { useEffect, useRef, useState } from "react";
import ResearchIntelligencePanel from "../../../components/ResearchIntelligencePanel";
import SharpKnowledgeGraph from "../../../components/SharpKnowledgeGraph";
import {
  ArrowLeft,
  Send,
  Trash2,
  Copy,
  BookOpen,
  Download,
  ShieldCheck,
} from "lucide-react";
import { useSharp } from "../hooks/useSharp";
import { validateCommand, COMMANDS } from "../adapters/commands";
import { TRANSLATIONS } from "../adapters/bible";
import "./sharp.css";

export default function SharpChat({
  onBack,
  userData = {},
  userId,
  onNavigate,
  onOpenScripture,
  onResearchNote,
  initialPrompt='',
  onConsumePrompt,
}) {
  const { status, ready, error, busy, setBusy, setError, initialize, request } =
    useSharp(userId);
  const preferred = String(userData.selectedTranslation || "KJV").toUpperCase();
  const [translation, setTranslation] = useState(preferred),
    [depth, setDepth] = useState("STANDARD"),
    [comparison, setComparison] = useState("WEB");
  const [messages, setMessages] = useState([]),
    [input, setInput] = useState(initialPrompt),
    [languages, setLanguages] = useState(false),
    [offline, setOffline] = useState(false);
  const pendingPrompt=useRef(initialPrompt);
  useEffect(()=>{if(initialPrompt)onConsumePrompt?.();},[initialPrompt,onConsumePrompt]);
  const end = useRef(null),
    inputRef = useRef(null),
    generation = useRef(0);
  useEffect(() => {
    generation.current++;
    setMessages([]);
    setInput(pendingPrompt.current||"");
    setLanguages(false);
  }, [userId]);
  useEffect(() => {
    end.current?.scrollIntoView({ block: "nearest" });
  }, [messages, busy]);
  const permitted = !!TRANSLATIONS[translation],
    installed = status?.translations?.find(
      (t) => t.translation === translation,
    )?.installed;
  const canAsk = ready?.translation === translation && !busy;
  async function ask(question = input) {
    const text = question.trim();
    if (!text || !canAsk) return;
    const session = generation.current;
    setInput("");
    setError("");
    setMessages((old) =>
      [...old, { role: "user", id: "user-" + Date.now(), text }].slice(-40),
    );
    setBusy(true);
    try {
      const response = await request("answer", {
        question: text.slice(0, 2000),
        depth,
      });
      if (session === generation.current)
        setMessages((old) =>
          [...old, { role: "assistant", ...response }].slice(-40),
        );
    } catch (e) {
      if (session === generation.current) setError(e.message);
    } finally {
      if (session === generation.current) setBusy(false);
      inputRef.current?.focus();
    }
  }
  async function clear() {
    generation.current++;
    setMessages([]);
    setInput("");
    setError("");
    if (ready)
      try {
        await request("reset");
      } catch (e) {
        setError(e.message);
      }
  }
  async function load() {
    setMessages([]);
    setLanguages(false);
    generation.current++;
    await initialize(translation, !installed);
  }
  async function loadLanguage() {
    setBusy(true);
    try {
      await request("lexicon");
      setLanguages(true);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function loadComparison() {
    setBusy(true);
    try {
      await request("translation", { translation: comparison, download: true });
      setError(
        `${comparison} is now available for explicit translation comparisons.`,
      );
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function copy(text) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      setError(
        "Clipboard access is unavailable. Select the response text and copy it manually.",
      );
    }
  }
  async function installOfflineShell() {
    try {
      if (!("serviceWorker" in navigator))
        throw Error(
          "Offline shell caching is not supported in this browser. Installed Bible data can still be queried while the app is open.",
        );
      const registration = await navigator.serviceWorker.register(
        "/sharp-offline-sw.js",
      );
      const worker =
        registration.active || registration.waiting || registration.installing;
      if (!worker) throw Error("Offline cache worker is not ready. Try again.");
      const assets = [
        window.location.origin + "/",
        ...performance.getEntriesByType("resource").map((e) => e.name),
      ].filter((url) => {
        const u = new URL(url);
        return (
          u.origin === window.location.origin &&
          (u.pathname === "/" || /\/static\/.*\.(js|css)$/.test(u.pathname))
        );
      });
      const channel = new MessageChannel();
      channel.port1.onmessage = (event) => {
        if (event.data.ok) {
          setOffline(true);
          setError(
            "Offline app shell cached. Installed Bible packs remain in device storage. Keep your normal account signed in; this does not bypass authentication.",
          );
        } else
          setError(event.data.error || "Offline shell could not be cached.");
      };
      worker.postMessage(
        { type: "CACHE_SHARP_SHELL", assets: [...new Set(assets)] },
        [channel.port2],
      );
    } catch (e) {
      setError(e.message);
    }
  }
  const last = messages.filter((m) => m.role === "assistant").at(-1);
  return (
    <section className="sharp2" aria-label="S.H.A.R.P. 3.0 assistant">
      <header className="sharp2-header">
        <button
          onClick={onBack}
          className="sharp2-button"
          aria-label="Back to Sword Drill"
        >
          <ArrowLeft size={18} />
        </button>
        <img src={`${process.env.PUBLIC_URL || ""}/sharp icon.png`} alt="" />
        <div>
          <h1>
            S.H.A.R.P. <span>3.0</span>
          </h1>
          <p>Biblical Reasoning Engine · Scripture Help, Analysis, Research &amp; Personalization</p>
        </div>
        <span className="sharp2-local">
          <ShieldCheck size={15} /> Local only
        </span>
      </header>
      <div className="sharp2-privacy">
        Your questions stay on this device. No external AI, remote inference, or
        cloud conversation history is used.
      </div>
      <details className="sharp2-proof"><summary>Research Intelligence tools</summary><ResearchIntelligencePanel edition={translation} disabled={ready?.translation!==translation||busy} onValidate={references=>request("validateCitations",{references})} onReference={reference=>onOpenScripture?.({reference,translation})} onNavigate={onNavigate}/></details>
      <details className="sharp2-proof"><summary>Knowledge Graph explorer</summary><SharpKnowledgeGraph bloodlinesUnlocked={Boolean(userData.unlockables?.bloodlines)} request={request} edition={translation} disabled={ready?.translation!==translation||busy} onReference={reference=>onOpenScripture?.({reference,translation})}/></details>
      <details className="sharp2-proof">
        <summary>Try a reasoning question</summary>
        <div className="sharp2-chips">
          {["Is Nathan the prophet the same person as Nathan son of David?","What are the different views on the Sabbath?","Does scripture teach that all suffering is punishment for personal sin?","Who gave birth to Samuel?","Compare explanations for suffering","Evaluate the suffering pattern","Evaluate argument: A -> B; A; therefore B"].map(q=><button key={q} disabled={!canAsk} onClick={()=>ask(q)}>{q}</button>)}
        </div>
      </details>
      <div className="sharp2-tools">
        <label>
          Bible edition
          <select
            aria-label="SHARP Bible edition"
            value={translation}
            onChange={(e) => {
              generation.current++;
              setTranslation(e.target.value);
              setMessages([]);
            }}
            disabled={busy}
          >
            {!TRANSLATIONS[preferred] && (
              <option value={preferred}>
                {preferred} — not a local SHARP edition
              </option>
            )}
            {Object.entries(TRANSLATIONS).map(([code, p]) => (
              <option key={code} value={code}>
                {code} · {p.size}
              </option>
            ))}
          </select>
        </label>
        <label>
          Explanation
          <select
            aria-label="Explanation depth"
            value={depth}
            onChange={(e) => setDepth(e.target.value)}
          >
            {[
              ["BRIEF", "Brief"],
              ["STANDARD", "Standard"],
              ["DETAILED", "Detailed"],
              ["BEGINNER", "Beginner"],
              ["STUDY_MODE", "Study mode"],
            ].map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <button
          className="sharp2-button"
          disabled={busy || !permitted}
          onClick={load}
        >
          <Download size={15} />
          {ready?.translation === translation
            ? "Reload local pack"
            : installed
              ? "Open installed pack"
              : `Install ${translation} pack${permitted ? " · " + TRANSLATIONS[translation].size : ""}`}
        </button>
        <button
          className="sharp2-button"
          onClick={clear}
          disabled={busy || !messages.length}
        >
          <Trash2 size={15} />
          Clear memory
        </button>
      </div>
      {!permitted && (
        <p className="sharp2-alert">
          {translation} is not authorized for offline SHARP retrieval. Choose a
          listed local edition explicitly; your app-wide preference is
          unchanged.
        </p>
      )}
      <div className="sharp2-status" role="status">
        {busy
          ? "Searching or preparing local knowledge…"
          : ready
            ? `${ready.translation}: ${ready.verses.toLocaleString()} verses · ${ready.persistent ? "Public index cached on device" : "Public index available in memory only"} · ${offline ? "Offline shell cached" : "Installed Bible knowledge works without a network while this app is open"}`
            : "Choose and install a Bible edition to enable local questions. The download size is shown before installation."}
      </div>
      {error && (
        <div className="sharp2-alert" role="status">
          {error}
        </div>
      )}
      <div
        className="sharp2-messages"
        role="log"
        aria-label="Conversation"
        aria-live="polite"
      >
        {!messages.length && (
          <div className="sharp2-welcome">
            <BookOpen size={32} />
            <h2>Start with a question. Examine the evidence.</h2>
            <p>
              I can connect source-linked biblical facts, reason through recorded relationships and events, explain topics, and retrieve passages. Quotations come directly from the installed Bible.
            </p>
            <div className="sharp2-chips">
              {[
                "How were Moses and Aaron related?",
                "Was Jesus a descendant of Abraham?",
                "Explain John 1:1",
                "Interlinear John 1:1",
                "How do I change translations?",
              ].map((q) => (
                <button key={q} disabled={!canAsk} onClick={() => ask(q)}>
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}
        {messages.map((message) => (
          <article
            key={message.id}
            className={`sharp2-message ${message.role}`}
          >
            <div className="sharp2-speaker">
              {message.role === "user" ? "You" : "S.H.A.R.P. 3.0"}
            </div>
            {message.role === "assistant" && message.plan?.primaryClaims?.length > 0 && <h3 className="sharp2-answer-heading">Explanation</h3>}
            <div className="sharp2-response">{message.text}</div>
            {message.plan?.reasoningSteps?.length > 0 && (
              <details className="sharp2-proof">
                <summary>How SHARP reached this conclusion</summary>
                {message.plan.reasoningSteps.map((step,i)=>(
                  <div key={i} className="sharp2-proof-step">
                    <strong>{step.kind==="deductive"?"Deductively supported":step.kind==="explicit"?"Recorded fact":step.kind==="disputed"?"Conflicting evidence":"Editorial context"}</strong>
                    <p>{step.rule.replaceAll("-"," ")}</p>
                    <ol>{step.premises.map((p,j)=><li key={j}>{p.text} <span className="sharp2-source">({p.reference}; {p.scope})</span></li>)}</ol>
                  </div>
                ))}
                <p className="sharp2-source">Rules are deterministic. An unrecorded fact is not treated as false.</p>
              </details>
            )}
            {message.citations?.length > 0 && <h3 className="sharp2-answer-heading sharp2-evidence-heading">{message.plan?.responseType === "limitation" ? "Related passages for further study" : "Supporting Scripture"}</h3>}
            {message.citations?.map((c) => (
              <blockquote className="sharp2-verse" key={c.id}>
                <p>{c.text}</p>
                <button
                  className="sharp2-reference"
                  onClick={() => onOpenScripture?.(c)}
                  disabled={!onOpenScripture}
                >
                  {c.reference} · {c.translation}
                  <BookOpen size={14} />
                </button>
              </blockquote>
            ))}
            {message.plan?.supportingEvidence
              ?.filter((r) => r.type === "lexicon")
              .map((r) => (
                <p key={r.id} className="sharp2-source">
                  Source: {r.provenance.sourceId} · {r.provenance.license}
                </p>
              ))}
            {message.plan?.commandIds?.length > 0 && (
              <div className="sharp2-chips">
                {message.plan.commandIds.map((id) => {
                  const command = validateCommand(id, !!userId);
                  return command && onNavigate ? (
                    <button key={id} onClick={() => onNavigate(command.view)}>
                      {command.label}
                    </button>
                  ) : (
                    <span key={id} className="sharp2-source">
                      {COMMANDS.find((c) => c.id === id)?.label}: sign in or use
                      the normal app menu.
                    </span>
                  );
                })}
              </div>
            )}
            {message.role === "assistant" && onNavigate && <button className="sharp2-copy" onClick={()=>onNavigate('knowledge-integration')}>Practice biblical knowledge</button>}
            {message.role === "assistant" && onNavigate && <button className="sharp2-copy" onClick={()=>onNavigate('research-lab')}>Open research laboratory</button>}
            {message.role === "assistant" && onResearchNote && (
              <button className="sharp2-copy" onClick={()=>onResearchNote({title:'S.H.A.R.P. research',reference:(message.citations||[]).map(c=>c.reference+' ('+c.translation+')').join('; ').slice(0,400),source:'S.H.A.R.P. 3.0 — research lead; verify against Scripture',body:String(message.text||'').slice(0,12000),tags:'SHARP'})}>Save to research notebook</button>
            )}
            {message.role === "assistant" && (
              <button
                className="sharp2-copy"
                aria-label="Copy response"
                onClick={() =>
                  copy(
                    [
                      message.text,
                      ...(message.citations || []).map(
                        (c) => `${c.text}\n${c.reference} (${c.translation})`,
                      ),
                    ].join("\n\n"),
                  )
                }
              >
                <Copy size={13} />
                Copy
              </button>
            )}
          </article>
        ))}
        {busy && (
          <p className="sharp2-searching" role="status">
            Working locally…
          </p>
        )}
        <div ref={end} />
      </div>
      {last && canAsk && (
        <div className="sharp2-chips sharp2-followups">
          {last.suggestions.map((q) => (
            <button key={q} onClick={() => ask(q)}>
              {q}
            </button>
          ))}
        </div>
      )}
      <form
        className="sharp2-input"
        onSubmit={(e) => {
          e.preventDefault();
          ask();
        }}
      >
        <label className="sharp2-sr" htmlFor="sharp2-question">
          Ask SHARP
        </label>
        <textarea
          ref={inputRef}
          id="sharp2-question"
          rows={2}
          maxLength={2000}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={
            canAsk
              ? "Ask about scripture or Sword Drill…"
              : "Install and open a local Bible pack first"
          }
          disabled={!canAsk}
          onKeyDown={(e) => {
            if (
              e.key === "Enter" &&
              !e.shiftKey &&
              !e.nativeEvent.isComposing &&
              window.matchMedia("(pointer:fine)").matches
            ) {
              e.preventDefault();
              ask();
            }
          }}
        />
        <button
          className="sharp2-send"
          disabled={!canAsk || !input.trim()}
          aria-label="Send question"
        >
          <Send size={20} />
        </button>
      </form>
      <details className="sharp2-details">
        <summary>Knowledge packs, offline use &amp; limitations</summary>
        <p>
          Local English collection: 66 books. Apocrypha and unlockable
          original-language collections are not silently added. The local fact graph supports bounded deductions. Missing course reviews, morphology, historical evidence, or interpretive positions are reported rather than guessed. No embedding model is downloaded.
        </p>
        <button
          className="sharp2-button"
          onClick={loadLanguage}
          disabled={!ready || busy || languages}
        >
          {languages
            ? "Language dictionaries loaded"
            : "Load language dictionaries · about 3 MB"}
        </button>
        <label>
          Comparison edition
          <select
            aria-label="Comparison edition"
            value={comparison}
            onChange={(e) => setComparison(e.target.value)}
          >
            {Object.entries(TRANSLATIONS).map(([code, p]) => (
              <option key={code} value={code}>
                {code} · {p.size}
              </option>
            ))}
          </select>
        </label>
        <button
          className="sharp2-button"
          disabled={!ready || busy}
          onClick={loadComparison}
        >
          Install comparison edition
        </button>
        <button
          className="sharp2-button"
          onClick={installOfflineShell}
          disabled={!ready || busy}
        >
          Cache app shell for offline reopening
        </button>
        <p>
          The shell option stores public app scripts and styles (several MB) as
          well as installed Bible data. It does not cache personal API responses
          or bypass login. Storage can be evicted by your browser. Strong’s
          entries: Open Scriptures 2009/2010, CC-BY-SA. Source wording and
          authorship are retained separately from scripture.
        </p>
        {status?.diagnostics?.map((d) => (
          <p key={d}>{d}</p>
        ))}
      </details>
    </section>
  );
}
