import { useCallback, useEffect, useRef, useState } from "react";
export function useSharp(userId) {
  const workerRef = useRef(null),
    pending = useRef(new Map()),
    counter = useRef(0);
  const [status, setStatus] = useState(null),
    [ready, setReady] = useState(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const request = useCallback(
    (action, payload = {}) =>
      new Promise((resolve, reject) => {
        if (!workerRef.current) {
          reject(
            Error("Local search worker is not available in this browser."),
          );
          return;
        }
        const requestId = ++counter.current;
        pending.current.set(requestId, { resolve, reject });
        workerRef.current.postMessage({ requestId, action, payload });
      }),
    [],
  );
  useEffect(() => {
    const requests = pending.current;
    let active = true;
    setStatus(null);
    setReady(null);
    setError("");
    setBusy(false);
    let worker;
    try {
      worker = new Worker(
        new URL("../workers/sharp.worker.ts", import.meta.url),
      );
      workerRef.current = worker;
      worker.onmessage = ({ data }) => {
        const p = pending.current.get(data.requestId);
        if (!p) return;
        pending.current.delete(data.requestId);
        data.ok ? p.resolve(data.data) : p.reject(Error(data.error));
      };
      worker.onerror = () => {
        setError(
          "The local search worker could not start. Refresh the app or use a browser with Web Worker support.",
        );
        for (const p of pending.current.values())
          p.reject(Error("Local worker failed."));
        pending.current.clear();
      };
      request("status")
        .then((value) => {
          if (active) setStatus(value);
        })
        .catch((e) => {
          if (active) setError(e.message);
        });
    } catch {
      setError(
        "Local search requires Web Worker support; no remote fallback is used.",
      );
    }
    return () => {
      active = false;
      worker?.terminate();
      workerRef.current = null;
      for (const p of requests.values())
        p.reject(Error("Conversation session closed."));
      requests.clear();
    };
  }, [userId, request]);
  const initialize = async (translation, download) => {
    setBusy(true);
    setError("");
    try {
      const info = await request("initialize", { translation, download });
      setReady(info);
      setStatus(await request("status"));
      return true;
    } catch (e) {
      setError(e.message);
      return false;
    } finally {
      setBusy(false);
    }
  };
  return { status, ready, error, busy, setBusy, setError, initialize, request };
}
