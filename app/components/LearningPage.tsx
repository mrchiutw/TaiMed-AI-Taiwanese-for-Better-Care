"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { clearPractice, decide, type ProgressState, type TopicMode, type Word, stats, visibleIds } from "../lib/progress";
import { useLearning } from "./LearningProvider";

function wordForId(words: Word[], id: number | undefined) {
  return words.find((word) => word.id === id);
}

function AccountNotice() {
  const { viewer, signInHref, signOutHref, syncState } = useLearning();
  const status = syncState === "guest" ? "訪客模式：重新整理後進度不會保留" :
    syncState === "loading" ? "正在同步雲端進度…" :
    syncState === "error" ? "雲端同步暫時失敗，請稍後再試" : "已同步個人進度";
  return (
    <div className="account-row" role="status">
      {viewer ? (
        <><span>已登入：{viewer.displayName}</span><a href={signOutHref}>登出</a></>
      ) : (
        <><span>可直接開始學習；登入後才會保存進度。</span><a href={signInHref}>登入以保存進度</a></>
      )}
      <span className="sync-copy">{status}</span>
    </div>
  );
}

export function LearningPage() {
  const { words, progress, isLoading, replaceProgress, resetProgress } = useLearning();
  const [undoStack, setUndoStack] = useState<ProgressState[]>([]);
  const [redoStack, setRedoStack] = useState<ProgressState[]>([]);
  const [notice, setNotice] = useState("");
  const [copyStatus, setCopyStatus] = useState("");
  const currentIds = useMemo(() => visibleIds(progress, words), [progress, words]);
  const current = wordForId(words, currentIds[progress.visibleIndex]);
  const summary = useMemo(() => stats(progress, words), [progress, words]);
  const canNext = visibleIds({ ...progress, groupIndex: progress.groupIndex + 1, visibleIndex: 0 }, words).length > 0;

  function commit(next: ProgressState, message = "") {
    setUndoStack((items) => [...items, progress]);
    setRedoStack([]);
    replaceProgress(next);
    setNotice(message);
    setCopyStatus("");
  }

  function choose(word: Word, decision: "skip" | "practice") {
    const next = decide(progress, word.id, decision);
    next.visibleIndex = progress.visibleIndex + 1;
    commit(next, decision === "practice" ? "已將「" + word.word + "」收錄到練習區。" : "已跳過「" + word.word + "」。");
  }

  function navigateCard(direction: -1 | 1) {
    const visibleIndex = progress.visibleIndex + direction;
    if (visibleIndex < 0 || visibleIndex >= currentIds.length) return;
    replaceProgress({ ...progress, visibleIndex });
    setNotice("");
    setCopyStatus("");
  }

  function undo() {
    const previous = undoStack.at(-1);
    if (!previous) return;
    setUndoStack((items) => items.slice(0, -1));
    setRedoStack((items) => [...items, progress]);
    replaceProgress(previous);
    setNotice("已回到上一個狀態。");
  }

  function redo() {
    const next = redoStack.at(-1);
    if (!next) return;
    setRedoStack((items) => items.slice(0, -1));
    setUndoStack((items) => [...items, progress]);
    replaceProgress(next);
    setNotice("已前進到下一個狀態。");
  }

  async function resetAll() {
    if (!window.confirm("確定要重製目前進度與待練習清單嗎？")) return;
    await resetProgress();
    setUndoStack([]);
    setRedoStack([]);
    setNotice("已重製目前進度。");
  }

  function applyStart() {
    const body = Number((document.querySelector("#bodyStartInput") as HTMLInputElement).value);
    const illness = Number((document.querySelector("#illnessStartInput") as HTMLInputElement).value);
    if (!Number.isInteger(body) || body < 1 || body > 407 || !Number.isInteger(illness) || illness < 1 || illness > 383) {
      setNotice("請輸入有效的起始序號。");
      return;
    }
    commit({ ...progress, startNumbers: { B: body, I: illness }, groupIndex: 0, visibleIndex: 0 },
      "已套用起點：生理構造 " + body + "、傷疾病痛 " + illness + "。");
  }

  function changeMode(topicMode: TopicMode) {
    if (topicMode === progress.topicMode) return;
    commit({ ...progress, topicMode, groupIndex: 0, visibleIndex: 0 }, "已切換主題模式。");
  }

  async function copyPractice() {
    const text = progress.practiceIds.map((id) => wordForId(words, id)?.word).filter(Boolean).join("\n");
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopyStatus("已複製");
    } catch {
      setCopyStatus("複製失敗，請手動複製。");
    }
  }

  if (isLoading) return <main className="app"><p className="progress-panel">正在載入詞彙與進度…</p></main>;

  return (
    <main className="app">
      <header className="app-header">
        <div className="body-mark" aria-hidden="true">台</div>
        <div>
          <h1>台語詞目篩選</h1>
          <div className="meta-row" aria-live="polite">
            <span className="pill">已處理 <strong>{summary.handled}</strong> / <strong>{summary.total}</strong></span>
            <span className="pill">剩餘 <strong>{summary.remaining}</strong></span>
            <span className="pill">待練習 <strong>{summary.practiceCount}</strong></span>
            <span className="pill">生理構造 <strong>407</strong></span>
            <span className="pill">傷疾病痛 <strong>383</strong></span>
          </div>
        </div>
      </header>
      <AccountNotice />

      <div className="tool-row">
        <button className="tool-button icon-only" type="button" aria-label="往回" disabled={!undoStack.length} onClick={undo}>←</button>
        <button className="tool-button icon-only" type="button" aria-label="向前" disabled={!redoStack.length} onClick={redo}>→</button>
        <button className="tool-button reset-button" type="button" onClick={() => void resetAll()}>清除進度</button>
        <Link className="tool-button primary-button review-link" href="/review">複習待練習</Link>
        <p className="progress-status" aria-live="polite">{notice}</p>
      </div>

      <section className="start-panel" aria-labelledby="startTitle">
        <div className="start-head">
          <h2 id="startTitle">指定起點</h2>
          <div className="source-links">
            <a href="https://sutian.moe.edu.tw/zh-hant/hunlui/20/" target="_blank" rel="noreferrer">生理構造索引</a>
            <a href="https://sutian.moe.edu.tw/zh-hant/hunlui/43/" target="_blank" rel="noreferrer">傷疾病痛索引</a>
          </div>
        </div>
        <fieldset className="mode-group">
          <legend className="mode-legend">主題模式</legend>
          <div className="mode-grid">
            {([["both", "兩者皆看"], ["body", "只看生理構造"], ["illness", "只看傷疾病痛"]] as const).map(([value, label]) => (
              <label className="mode-option" key={value}>
                <input type="radio" name="topicMode" checked={progress.topicMode === value} onChange={() => changeMode(value)} />
                <span>{label}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="start-grid">
          <label className="start-field" htmlFor="bodyStartInput">生理構造序號
            <input id="bodyStartInput" type="number" min="1" max="407" defaultValue={progress.startNumbers.B} />
          </label>
          <label className="start-field" htmlFor="illnessStartInput">傷疾病痛序號
            <input id="illnessStartInput" type="number" min="1" max="383" defaultValue={progress.startNumbers.I} />
          </label>
          <button className="tool-button primary-button" type="button" onClick={applyStart}>套用起點</button>
        </div>
      </section>

      <section className="word-grid" aria-label="待篩選詞目">
        {current ? (
          <article className="word-card" data-code={current.code}>
            <button className="word-star" type="button" title="待練習" aria-label={"標記「" + current.word + "」為待練習"}
              data-state={progress.decisionsById[String(current.id)] === "practice" ? "practice" : "none"}
              onClick={() => choose(current, progress.decisionsById[String(current.id)] === "practice" ? "skip" : "practice")}>★</button>
            <div className="word-meta">
              <span className="category-tag">{current.category}</span>
              <span>序號 {current.categoryNumber}</span>
              <span className="group-progress">本組 {progress.visibleIndex + 1} / {currentIds.length}</span>
            </div>
            <a className="word-link" href={current.url} target="_blank" rel="noreferrer">{current.word}</a>
            <div className="word-body">
              <p className="reading"><span className="reading-label">音讀 </span>{current.reading}</p>
              {current.definition && <p className="definition"><span className="definition-label">釋義 </span>{current.definition}</p>}
            </div>
            <div className="card-nav-actions" aria-label="詞卡導覽">
              <button className="btn-card-nav" type="button" disabled={progress.visibleIndex === 0}
                onClick={() => navigateCard(-1)}>上一個</button>
              <button className="btn-card-nav" type="button" disabled={progress.visibleIndex >= currentIds.length - 1}
                onClick={() => navigateCard(1)}>下一個</button>
            </div>
            <div className="card-actions">
              <button className="btn-keep" type="button" onClick={() => choose(current, "practice")}>收錄到練習區</button>
              <button className="btn-skip" type="button" onClick={() => choose(current, "skip")}>跳過</button>
            </div>
          </article>
        ) : (
          <div className="done-state"><p>這一組已完成。</p></div>
        )}
      </section>

      <nav className="group-nav" aria-label="詞卡分組導覽">
        <button className="btn-card-nav" type="button" disabled={progress.groupIndex === 0}
          onClick={() => commit({ ...progress, groupIndex: progress.groupIndex - 1, visibleIndex: 0 }, "已回到上一組。")}>上一組</button>
        <span className="group-nav-label">第 {progress.groupIndex + 1} 組</span>
        <button className="btn-card-nav" type="button" disabled={!canNext}
          onClick={() => commit({ ...progress, groupIndex: progress.groupIndex + 1, visibleIndex: 0 }, "已載入下一組。")}>下一組</button>
      </nav>

      <section className="output-panel" aria-labelledby="practiceTitle" hidden>
        <div className="output-head">
          <h2 id="practiceTitle">練習區</h2>
          <div className="output-actions">
            <button className="clear-button" type="button" disabled={!progress.practiceIds.length}
              onClick={() => commit(clearPractice(progress), "已清空練習區。")}>清空</button>
            <button className="copy-button" type="button" disabled={!progress.practiceIds.length} onClick={() => void copyPractice()}>一鍵複製</button>
          </div>
        </div>
        <textarea className="output-box" readOnly aria-label="待練習詞彙"
          value={progress.practiceIds.map((id) => wordForId(words, id)?.word).filter(Boolean).join("\n")} />
        <p className="copy-status" aria-live="polite">{copyStatus}</p>
      </section>
    </main>
  );
}
