export type TopicMode = "both" | "body" | "illness";
export type Decision = "skip" | "practice";
export type CategoryCode = "B" | "I";

export type Word = {
  id: number;
  code: CategoryCode;
  category: string;
  categoryNumber: number;
  suId: number;
  word: string;
  reading: string;
  definition: string;
  example: string;
  url: string;
};

export type ProgressState = {
  version: 1;
  topicMode: TopicMode;
  startNumbers: Record<CategoryCode, number>;
  groupIndex: number;
  visibleIndex: number;
  decisionsById: Record<string, Decision>;
  practiceIds: number[];
};

const LIMITS: Record<CategoryCode, number> = { B: 407, I: 383 };
const LABELS: Record<CategoryCode, string> = { B: "生理構造", I: "傷疾病痛" };

export function createDefaultProgressState(): ProgressState {
  return {
    version: 1,
    topicMode: "both",
    startNumbers: { B: 1, I: 1 },
    groupIndex: 0,
    visibleIndex: 0,
    decisionsById: {},
    practiceIds: [],
  };
}

export function parseWords(raw: string): Word[] {
  return raw.trim().split(/\r?\n/).map((line) => {
    const [id, code, categoryNumber, suId, word, reading, definition = "", example = ""] = line.split("\t");
    const typedCode: CategoryCode = code === "I" ? "I" : "B";
    return {
      id: Number(id),
      code: typedCode,
      category: LABELS[typedCode],
      categoryNumber: Number(categoryNumber),
      suId: Number(suId),
      word,
      reading,
      definition,
      example,
      url: "https://sutian.moe.edu.tw/zh-hant/su/" + suId + "/",
    };
  }).filter((entry) => Number.isInteger(entry.id) && Boolean(entry.word));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function isWordId(value: unknown) {
  return Number.isInteger(value) && value >= 1 && value <= 790;
}

function start(value: unknown, code: CategoryCode) {
  return Number.isInteger(value) && value >= 1 && value <= LIMITS[code] ? value : 1;
}

export function normalizeProgressState(value: unknown): ProgressState {
  if (!isRecord(value)) return createDefaultProgressState();
  const decisionsById: Record<string, Decision> = {};
  if (isRecord(value.decisionsById)) {
    for (const [rawId, decision] of Object.entries(value.decisionsById)) {
      const id = Number(rawId);
      if (isWordId(id) && (decision === "skip" || decision === "practice")) decisionsById[String(id)] = decision;
    }
  }
  const practiceIds: number[] = [];
  const seen = new Set<number>();
  if (Array.isArray(value.practiceIds)) {
    for (const id of value.practiceIds) {
      if (isWordId(id) && decisionsById[String(id)] === "practice" && !seen.has(id)) {
        practiceIds.push(id);
        seen.add(id);
      }
    }
  }
  for (const [rawId, decision] of Object.entries(decisionsById)) {
    const id = Number(rawId);
    if (decision === "practice" && !seen.has(id)) practiceIds.push(id);
  }
  const starts = isRecord(value.startNumbers) ? value.startNumbers : {};
  return {
    version: 1,
    topicMode: value.topicMode === "body" || value.topicMode === "illness" ? value.topicMode : "both",
    startNumbers: { B: start(starts.B, "B"), I: start(starts.I, "I") },
    groupIndex: Number.isInteger(value.groupIndex) && value.groupIndex >= 0 ? value.groupIndex : 0,
    visibleIndex: Number.isInteger(value.visibleIndex) && value.visibleIndex >= 0 ? value.visibleIndex : 0,
    decisionsById,
    practiceIds,
  };
}

function byCode(words: Word[]) {
  return { B: words.filter((word) => word.code === "B"), I: words.filter((word) => word.code === "I") };
}

export function visibleIds(state: ProgressState, words: Word[]) {
  const categories = byCode(words);
  const counts: Record<CategoryCode, number> =
    state.topicMode === "both" ? { B: 5, I: 5 } : state.topicMode === "body" ? { B: 10, I: 0 } : { B: 0, I: 10 };
  const groups: Record<CategoryCode, number[]> = { B: [], I: [] };
  (["B", "I"] as CategoryCode[]).forEach((code) => {
    if (!counts[code]) return;
    const offset = state.startNumbers[code] - 1 + state.groupIndex * counts[code];
    groups[code] = categories[code].slice(offset, offset + counts[code]).map((word) => word.id);
  });
  if (state.topicMode === "both" && (groups.B.length < 5 || groups.I.length < 5)) return [];
  if (state.topicMode === "body") return groups.B;
  if (state.topicMode === "illness") return groups.I;
  return groups.B.flatMap((id, index) => [id, groups.I[index]]).filter(Number.isInteger);
}

export function stats(state: ProgressState, words: Word[]) {
  const categories = byCode(words);
  const body = categories.B.slice(state.startNumbers.B - 1).map((word) => word.id);
  const illness = categories.I.slice(state.startNumbers.I - 1).map((word) => word.id);
  const ids = state.topicMode === "body" ? body : state.topicMode === "illness" ? illness :
    body.slice(0, Math.min(body.length, illness.length)).flatMap((id, index) => [id, illness[index]]);
  const handled = ids.filter((id) => Boolean(state.decisionsById[String(id)])).length;
  return { handled, total: ids.length, remaining: Math.max(ids.length - handled, 0), practiceCount: state.practiceIds.length };
}

export function decide(state: ProgressState, id: number, decision: Decision): ProgressState {
  const next = normalizeProgressState(state);
  next.decisionsById[String(id)] = decision;
  next.practiceIds = next.practiceIds.filter((value) => value !== id);
  if (decision === "practice") next.practiceIds.push(id);
  return next;
}

export function clearPractice(state: ProgressState): ProgressState {
  const next = normalizeProgressState(state);
  next.practiceIds.forEach((id) => { next.decisionsById[String(id)] = "skip"; });
  next.practiceIds = [];
  return next;
}

export function movePracticeToEnd(state: ProgressState, id: number): ProgressState {
  const next = normalizeProgressState(state);
  if (next.decisionsById[String(id)] !== "practice") return next;
  next.practiceIds = [...next.practiceIds.filter((value) => value !== id), id];
  return next;
}
