import type { Suggestion } from "./recommendations";
export type Outcome = "unanswered" | "moot" | "unresolved" | "solved";
export type PriorEntry = {
  date: string;
  entryId: string;
  outcome: Outcome;
  note: string;
};
export type Concern = {
  id: string;
  entryId: string;
  text: string;
  score: number;
  outcome: Outcome;
  note: string;
  suggestions: Suggestion[];
  suggestionsFor: string;
  chosenAction: string;
  previous?: PriorEntry;
};
export type Board = (Concern | null)[];
export type ArchivedConcern = { slot: number; concern: Concern };
export type Day = {
  date: string;
  startedAt: number;
  nextBoundary: number;
  board: Board;
  archived: ArchivedConcern[];
};
export type AppState = {
  version: 2;
  current: Day;
  history: Day[];
  cutoffMinutes: number;
};
export const emptyBoard = (): Board => Array.from({ length: 8 }, () => null);
export function createId(): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}
export function urgency(score: number) {
  if (score <= 3) return "Low priority";
  if (score === 4) return "Neutral";
  if (score === 5) return "Watch list";
  return "Needs attention";
}
export function makeConcern(text: string, score: number): Concern {
  return {
    id: createId(),
    entryId: createId(),
    text,
    score,
    outcome: "unanswered",
    note: "",
    suggestions: [],
    suggestionsFor: "",
    chosenAction: "",
  };
}
export function saveConcern(
  board: Board,
  slot: number,
  text: string,
  score: number,
): Board {
  if (board.length !== 8 || !Number.isInteger(slot) || slot < 0 || slot > 7)
    throw new Error("Choose one of the eight positions.");
  if (!text.trim()) throw new Error("Write a concern before saving.");
  if (!Number.isInteger(score) || score < 1 || score > 10)
    throw new Error("Choose a whole-number urgency from 1 to 10.");
  return board.map((item, index) =>
    index === slot
      ? {
          ...(item ?? makeConcern(text.trim(), score)),
          text: text.trim(),
          score,
        }
      : item,
  );
}
export function updateConcern(
  state: AppState,
  slot: number,
  patch: Partial<
    Pick<
      Concern,
      "suggestions" | "suggestionsFor" | "chosenAction" | "outcome" | "note"
    >
  >,
): AppState {
  if (!state.current.board[slot]) throw new Error("Save this concern first.");
  return {
    ...state,
    current: {
      ...state.current,
      board: state.current.board.map((item, index) =>
        index === slot && item ? { ...item, ...patch } : item,
      ),
    },
  };
}
export function archiveConcern(state: AppState, slot: number): AppState {
  const concern = state.current.board[slot];
  if (!concern) return state;
  return {
    ...state,
    current: {
      ...state.current,
      board: state.current.board.map((item, index) =>
        index === slot ? null : item,
      ),
      archived: [...state.current.archived, { slot, concern }],
    },
  };
}
