import { emptyBoard, createId } from "./domain";
import type { AppState, Board, Day } from "./domain";
export function dateKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
export function dateFromKey(key: string): Date {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day, 12);
}
export function addDays(key: string, days: number): string {
  const date = dateFromKey(key);
  date.setDate(date.getDate() + days);
  return dateKey(date);
}
export function dutyDate(now: Date, cutoff: number): string {
  const date = new Date(now);
  if (date.getHours() * 60 + date.getMinutes() < cutoff)
    date.setDate(date.getDate() - 1);
  return dateKey(date);
}
function boundary(key: string, cutoff: number): number {
  const date = dateFromKey(key);
  date.setHours(Math.floor(cutoff / 60), cutoff % 60, 0, 0);
  return date.getTime();
}
export function createDay(
  now: Date,
  cutoff = 0,
  board: Board = emptyBoard(),
): Day {
  const date = dutyDate(now, cutoff);
  return {
    date,
    startedAt: boundary(date, cutoff),
    nextBoundary: boundary(addDays(date, 1), cutoff),
    board,
    archived: [],
  };
}
export function freshState(now = new Date()): AppState {
  return { version: 2, current: createDay(now), history: [], cutoffMinutes: 0 };
}
export function reconcileDays(state: AppState, now = new Date()): AppState {
  const old = state.current;
  if (now.getTime() < old.nextBoundary) return state;
  // A cutoff edit takes effect after the stored boundary; never move a label backward.
  const date = [dutyDate(now, state.cutoffMinutes), addDays(old.date, 1)]
    .sort()
    .at(-1)!;
  const board = old.board.map((concern) => {
    if (
      !concern ||
      concern.score < 6 ||
      !["unanswered", "unresolved"].includes(concern.outcome)
    )
      return null;
    return {
      ...concern,
      entryId: createId(),
      outcome: "unanswered" as const,
      note: "",
      previous: {
        date: old.date,
        entryId: concern.entryId,
        outcome: concern.outcome,
        note: concern.note,
      },
    };
  });
  return {
    ...state,
    history: [...state.history, old],
    current: {
      date,
      startedAt: Math.min(
        now.getTime(),
        Math.max(old.nextBoundary, boundary(date, state.cutoffMinutes)),
      ),
      nextBoundary: boundary(addDays(date, 1), state.cutoffMinutes),
      board,
      archived: [],
    },
  };
}
export function changeCutoff(state: AppState, cutoff: number): AppState {
  if (!Number.isInteger(cutoff) || cutoff < 0 || cutoff > 1439)
    throw new Error("Choose a valid cutoff time.");
  return { ...state, cutoffMinutes: cutoff };
}
export function recentDates(now = new Date()): string[] {
  return Array.from({ length: 30 }, (_, i) => addDays(dateKey(now), -i));
}
