import { emptyBoard } from "./domain";
import type { Board, Concern } from "./domain";

export const STORAGE_KEY = "focus8.board.v1";
export type StorageIssue = "unreadable" | "unavailable" | null;
export type LoadedBoard = {
  board: Board;
  issue: StorageIssue;
  raw: string | null;
};

function isConcern(value: unknown): value is Concern {
  if (!value || typeof value !== "object") return false;
  const c = value as Partial<Concern>;
  return (
    typeof c.id === "string" &&
    c.id.length > 0 &&
    typeof c.text === "string" &&
    c.text.trim().length > 0 &&
    Number.isInteger(c.score) &&
    Number(c.score) >= 1 &&
    Number(c.score) <= 10 &&
    c.outcome === "unanswered"
  );
}

export function loadBoard(): LoadedBoard {
  let raw: string | null;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
  } catch {
    return { board: emptyBoard(), issue: "unavailable", raw: null };
  }
  if (raw === null) return { board: emptyBoard(), issue: null, raw };
  try {
    const data: unknown = JSON.parse(raw);
    if (!data || typeof data !== "object") throw new Error();
    const { version, board } = data as { version?: unknown; board?: unknown };
    if (
      version !== 1 ||
      !Array.isArray(board) ||
      board.length !== 8 ||
      !board.every((item) => item === null || isConcern(item))
    )
      throw new Error();
    const ids = board.filter(isConcern).map((item) => item.id);
    if (new Set(ids).size !== ids.length) throw new Error();
    return { board, issue: null, raw };
  } catch {
    return { board: emptyBoard(), issue: "unreadable", raw };
  }
}

export function persistBoard(board: Board): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, board }));
    return true;
  } catch {
    return false;
  }
}

export function deleteBoard(): boolean {
  try {
    localStorage.removeItem(STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
