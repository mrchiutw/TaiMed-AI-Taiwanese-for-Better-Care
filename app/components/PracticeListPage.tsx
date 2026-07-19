"use client";

import Link from "next/link";
import { useLearning } from "./LearningProvider";

export function PracticeListPage() {
  const { words, progress, isLoading, replaceProgress } = useLearning();
  const practiceWords = progress.practiceIds
    .map((id) => words.find((item) => item.id === id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  function startReviewFrom(wordId: number) {
    const startingIndex = progress.practiceIds.indexOf(wordId);
    if (startingIndex === -1) return;
    replaceProgress({
      ...progress,
      practiceIds: [
        ...progress.practiceIds.slice(startingIndex),
        ...progress.practiceIds.slice(0, startingIndex),
      ],
    });
  }

  return (
    <main className="app">
      <header className="app-header">
        <div className="body-mark" aria-hidden="true">台</div>
        <div>
          <h1>待練習詞彙</h1>
          <div className="meta-row">
            <span className="pill">共 <strong>{progress.practiceIds.length}</strong> 個詞彙</span>
            <span className="pill">點選詞彙可查看教育部詞條</span>
          </div>
        </div>
      </header>

      <div className="tool-row practice-page-tools">
        <Link className="tool-button review-link" href="/review">返回翻卡複習</Link>
        <Link className="tool-button primary-button review-link" href="/">繼續篩選詞目</Link>
      </div>

      <section className="practice-page" aria-labelledby="practiceListTitle">
        <div className="practice-page-heading">
          <h2 id="practiceListTitle">我的待練習詞彙</h2>
          <p>這些詞彙會依收錄順序排列，完成複習後會自動從此清單移除。</p>
        </div>
        {isLoading ? (
          <div className="done-state">正在載入詞彙…</div>
        ) : practiceWords.length ? (
          <div className="practice-card-grid">
            {practiceWords.map((word, index) => (
              <article className="practice-item" data-code={word.code} key={word.id}>
                <span className="practice-index">{String(index + 1).padStart(2, "0")}</span>
                <div>
                  <span className="category-tag">{word.category}</span>
                  <a className="practice-word" href={word.url} target="_blank" rel="noreferrer">{word.word}</a>
                  <p>{word.reading}</p>
                  <Link className="practice-start" href="/review" onClick={() => startReviewFrom(word.id)}>開始複習</Link>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="done-state">
            <p>目前沒有待練習詞彙。</p>
            <Link className="tool-button primary-button review-link" href="/">回到詞目篩選</Link>
          </div>
        )}
      </section>
    </main>
  );
}
