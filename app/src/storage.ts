import { makeConcern } from "./domain";
import type { AppState, Concern, Day, Outcome } from "./domain";
import { dateFromKey, dateKey, freshState, reconcileDays } from "./duty-days";
export const STORAGE_KEY = "focus8.app.v2";
export const LEGACY_KEY = "focus8.board.v1";
export type StorageIssue = "unreadable" | "unavailable" | null;
export type LoadedApp = {
  state: AppState;
  issue: StorageIssue;
  raw: string | null;
  needsSave: boolean;
};
const object = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === "object" && !Array.isArray(v);
const outcome = (v: unknown): v is Outcome =>
  typeof v === "string" &&
  ["unanswered", "moot", "unresolved", "solved"].includes(v);
const validDate = (v: unknown): v is string =>
  typeof v === "string" &&
  /^\d{4}-\d{2}-\d{2}$/.test(v) &&
  dateKey(dateFromKey(v)) === v;
const baseConcern = (v: unknown): v is Record<string, unknown> =>
  object(v) &&
  typeof v.id === "string" &&
  v.id.length > 0 &&
  typeof v.text === "string" &&
  v.text.trim().length > 0 &&
  Number.isInteger(v.score) &&
  Number(v.score) >= 1 &&
  Number(v.score) <= 10 &&
  outcome(v.outcome);
function isConcern(v: unknown): v is Concern {
  if (
    !baseConcern(v) ||
    typeof v.entryId !== "string" ||
    !v.entryId ||
    typeof v.note !== "string" ||
    typeof v.chosenAction !== "string" ||
    typeof v.suggestionsFor !== "string" ||
    !Array.isArray(v.suggestions)
  )
    return false;
  if (
    ![0, 2].includes(v.suggestions.length) ||
    !v.suggestions.every(
      (s) =>
        object(s) &&
        typeof s.id === "string" &&
        !!s.id &&
        typeof s.category === "string" &&
        typeof s.text === "string" &&
        !!s.text,
    )
  )
    return false;
  if (new Set(v.suggestions.map((s) => s.id)).size !== v.suggestions.length)
    return false;
  if (
    v.previous !== undefined &&
    (!object(v.previous) ||
      !validDate(v.previous.date) ||
      typeof v.previous.entryId !== "string" ||
      !outcome(v.previous.outcome) ||
      typeof v.previous.note !== "string")
  )
    return false;
  return true;
}
function isDay(v: unknown): v is Day {
  if (
    !object(v) ||
    !validDate(v.date) ||
    typeof v.startedAt !== "number" ||
    !Number.isFinite(v.startedAt) ||
    typeof v.nextBoundary !== "number" ||
    !Number.isFinite(v.nextBoundary) ||
    v.nextBoundary <= v.startedAt ||
    !Array.isArray(v.board) ||
    v.board.length !== 8 ||
    !v.board.every((c) => c === null || isConcern(c)) ||
    !Array.isArray(v.archived) ||
    !v.archived.every(
      (a) =>
        object(a) &&
        Number.isInteger(a.slot) &&
        Number(a.slot) >= 0 &&
        Number(a.slot) < 8 &&
        isConcern(a.concern),
    )
  )
    return false;
  const entries = [
    ...v.board.filter(isConcern),
    ...v.archived.map((a) => a.concern as Concern),
  ];
  return (
    new Set(entries.map((c) => c.entryId)).size === entries.length &&
    new Set(entries.map((c) => c.id)).size === entries.length
  );
}
export function loadApp(now = new Date()): LoadedApp {
  let raw: string | null;
  let fromLegacy = false;
  try {
    const current = localStorage.getItem(STORAGE_KEY);
    raw = current ?? localStorage.getItem(LEGACY_KEY);
    fromLegacy = current === null && raw !== null;
  } catch {
    return {
      state: freshState(now),
      issue: "unavailable",
      raw: null,
      needsSave: false,
    };
  }
  if (raw === null)
    return { state: freshState(now), issue: null, raw, needsSave: false };
  try {
    const data: unknown = JSON.parse(raw);
    if (!object(data)) throw new Error();
    let state: AppState;
    if (data.version === 1) {
      if (
        !Array.isArray(data.board) ||
        data.board.length !== 8 ||
        !data.board.every(
          (c) => c === null || (baseConcern(c) && c.outcome === "unanswered"),
        )
      )
        throw new Error();
      const ids = data.board.filter(baseConcern).map((c) => c.id);
      if (new Set(ids).size !== ids.length) throw new Error();
      state = freshState(now);
      state.current.board = data.board.map((c) =>
        c === null ? null : { ...makeConcern(c.text, c.score), id: c.id },
      );
    } else {
      if (
        data.version !== 2 ||
        !isDay(data.current) ||
        !Array.isArray(data.history) ||
        !data.history.every(isDay) ||
        !Number.isInteger(data.cutoffMinutes) ||
        Number(data.cutoffMinutes) < 0 ||
        Number(data.cutoffMinutes) > 1439
      )
        throw new Error();
      if (
        new Set([...data.history.map((d) => d.date), data.current.date])
          .size !==
          data.history.length + 1 ||
        data.history.some((d) => d.date >= (data.current as Day).date)
      )
        throw new Error();
      state = data as unknown as AppState;
    }
    const reconciled = reconcileDays(state, now);
    return {
      state: reconciled,
      issue: null,
      raw,
      needsSave: fromLegacy || data.version === 1 || reconciled !== state,
    };
  } catch {
    return {
      state: freshState(now),
      issue: "unreadable",
      raw,
      needsSave: false,
    };
  }
}
export function persistApp(state: AppState): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    // An older open tab must not overwrite the new-format board and history.
    try {
      localStorage.removeItem(LEGACY_KEY);
    } catch {
      /* The current format was saved successfully. */
    }
    return true;
  } catch {
    return false;
  }
}
export function deleteApp(): boolean {
  try {
    localStorage.removeItem(LEGACY_KEY);
    localStorage.removeItem(STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
