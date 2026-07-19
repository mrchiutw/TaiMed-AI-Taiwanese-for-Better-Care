"use client";

import Link from "next/link";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { decide, type ProgressState, type Word } from "../lib/progress";
import { useLearning } from "./LearningProvider";

function reviewOrder(practiceIds: number[], startId: number | null) {
  const startIndex = startId === null ? 0 : practiceIds.indexOf(startId);
  if (startIndex <= 0) return practiceIds;
  return [...practiceIds.slice(startIndex), ...practiceIds.slice(0, startIndex)];
}

function ReviewSession({
  words,
  progress,
  replaceProgress,
  startId,
}: {
  words: Word[];
  progress: ProgressState;
  replaceProgress: (next: ProgressState) => void;
  startId: number | null;
}) {
  const [revealed, setRevealed] = useState(false);
  const [reviewIds, setReviewIds] = useState(() => reviewOrder(progress.practiceIds, startId));
  const word = words.find((item) => item.id === reviewIds[0]);

  function stillPractice() {
    if (!word) return;
    setReviewIds((ids) => [...ids.slice(1), word.id]);
    setRevealed(false);
  }

  function familiar() {
    if (!word) return;
    replaceProgress(decide(progress, word.id, "skip"));
    setReviewIds((ids) => ids.filter((id) => id !== word.id));
    setRevealed(false);
  }

  if (!word) {
    return (
      <div className="done-state">
        <p>目前沒有待練習詞彙。</p>
        <Link className="tool-button primary-button review-link" href="/">回到詞目篩選</Link>
      </div>
    );
  }

  return (
    <article className="word-card review-card" data-code={word.code}>
      {!revealed ? (
        <div className="review-front">
          <span className="category-tag">{word.category}</span>
          <p className="review-word">{word.word}</p>
          <p className="review-hint">先想想它的音讀與意思，再揭示答案。</p>
          <button className="tool-button primary-button" type="button" onClick={() => setRevealed(true)}>顯示答案</button>
        </div>
      ) : (
        <div className="review-back">
          <p className="review-word">{word.word}</p>
          <p className="review-answer"><strong>音讀 </strong>{word.reading}</p>
          <p className="review-answer"><strong>釋義 </strong>{word.definition || "未提供"}</p>
          {word.example && <p className="review-answer"><strong>例句 </strong>{word.example}</p>}
          <a href={word.url} target="_blank" rel="noreferrer">查看教育部詞條</a>
          <div className="review-actions">
            <button className="btn-skip" type="button" onClick={stillPractice}>仍待練習</button>
            <button className="btn-keep" type="button" onClick={familiar}>已練熟</button>
          </div>
        </div>
      )}
    </article>
  );
}

export function ReviewPage() {
  const { words, progress, isLoading, replaceProgress } = useLearning();
  const searchParams = useSearchParams();
  const requestedStartId = Number(searchParams.get("start"));
  const startId = Number.isInteger(requestedStartId) && requestedStartId > 0 ? requestedStartId : null;

  return (
    <main className="app">
      <header className="app-header">
        <div className="body-mark" aria-hidden="true">台</div>
        <div>
          <h1>複習待練習詞彙</h1>
          <div className="meta-row">
            <span className="pill">待練習 <strong>{progress.practiceIds.length}</strong></span>
            <span className="pill">翻卡自我測驗</span>
          </div>
        </div>
      </header>
      <div className="tool-row review-tools">
        <Link className="tool-button review-link" href="/">返回詞目篩選</Link>
        <Link className="tool-button primary-button review-link" href="/practice">待練習詞彙 <strong>{progress.practiceIds.length}</strong></Link>
      </div>

      <section className="review-shell word-grid" aria-label="待練習翻卡">
        {isLoading ? (
          <div className="done-state">正在載入詞彙…</div>
        ) : (
          <ReviewSession key={startId ?? "first"} words={words} progress={progress}
            replaceProgress={replaceProgress} startId={startId} />
        )}
      </section>
    </main>
  );
}
