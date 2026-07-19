"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { createDefaultProgressState, normalizeProgressState, parseWords, type ProgressState, type Word } from "../lib/progress";

type Viewer = { displayName: string; email: string } | null;
type SyncState = "loading" | "saved" | "error" | "guest";

type LearningContextValue = {
  viewer: Viewer;
  signInHref: string;
  signOutHref: string;
  words: Word[];
  progress: ProgressState;
  isLoading: boolean;
  syncState: SyncState;
  replaceProgress: (next: ProgressState) => void;
  resetProgress: () => Promise<void>;
};

const LearningContext = createContext<LearningContextValue | null>(null);

export function LearningProvider({
  children,
  viewer,
  signInHref,
  signOutHref,
}: {
  children: React.ReactNode;
  viewer: Viewer;
  signInHref: string;
  signOutHref: string;
}) {
  const [words, setWords] = useState<Word[]>([]);
  const [progress, setProgress] = useState<ProgressState>(createDefaultProgressState);
  const [isLoading, setIsLoading] = useState(true);
  const [syncState, setSyncState] = useState<SyncState>(viewer ? "loading" : "guest");
  const saveQueue = useRef<Promise<void>>(Promise.resolve());

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const raw = await fetch("/words.tsv").then((response) => {
          if (!response.ok) throw new Error("word data unavailable");
          return response.text();
        });
        if (cancelled) return;
        setWords(parseWords(raw));
        if (!viewer) {
          setProgress(createDefaultProgressState());
          setSyncState("guest");
          return;
        }
        const response = await fetch("/api/progress", { cache: "no-store" });
        if (!response.ok) throw new Error("progress unavailable");
        const payload = (await response.json()) as { state?: unknown };
        if (!cancelled) {
          setProgress(normalizeProgressState(payload.state));
          setSyncState("saved");
        }
      } catch {
        if (!cancelled) setSyncState(viewer ? "error" : "guest");
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }
    void load();
    return () => { cancelled = true; };
  }, [viewer?.email]);

  const queueSave = useCallback((next: ProgressState) => {
    if (!viewer) return;
    setSyncState("loading");
    saveQueue.current = saveQueue.current.catch(() => undefined).then(async () => {
      const response = await fetch("/api/progress", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(next),
      });
      if (!response.ok) throw new Error("save failed");
    }).then(
      () => setSyncState("saved"),
      () => setSyncState("error"),
    );
  }, [viewer]);

  const replaceProgress = useCallback((next: ProgressState) => {
    const normalized = normalizeProgressState(next);
    setProgress(normalized);
    queueSave(normalized);
  }, [queueSave]);

  const resetProgress = useCallback(async () => {
    const initial = createDefaultProgressState();
    setProgress(initial);
    if (!viewer) return;
    setSyncState("loading");
    saveQueue.current = saveQueue.current.catch(() => undefined).then(async () => {
      const response = await fetch("/api/progress", { method: "DELETE" });
      if (!response.ok) throw new Error("reset failed");
    }).then(
      () => setSyncState("saved"),
      () => setSyncState("error"),
    );
    await saveQueue.current;
  }, [viewer]);

  return (
    <LearningContext.Provider value={{
      viewer, signInHref, signOutHref, words, progress, isLoading, syncState, replaceProgress, resetProgress,
    }}>
      {children}
    </LearningContext.Provider>
  );
}

export function useLearning() {
  const value = useContext(LearningContext);
  if (!value) throw new Error("LearningProvider is missing");
  return value;
}
