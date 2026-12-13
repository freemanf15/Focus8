import { test, expect } from "@playwright/test";
import { candidates, sampleSuggestions } from "../src/recommendations";
import {
  archiveConcern,
  makeConcern,
  saveConcern,
  updateConcern,
} from "../src/domain";
import type { Outcome } from "../src/domain";
import {
  changeCutoff,
  createDay,
  freshState,
  reconcileDays,
} from "../src/duty-days";

test("matching uses complete words and phrases and samples relevant distinct alternatives", () => {
  const subordinate = candidates("I'm having a problem with my SUBORDINATE!");
  expect(subordinate.every((s) => s.id.startsWith("supervising-"))).toBe(true);
  expect(
    candidates("The plate is broken").every((s) => s.id.startsWith("general-")),
  ).toBe(true);
  const multi = candidates("My direct report missed the deadline");
  expect(new Set(multi.map((s) => s.category)).size).toBe(2);
  const first = sampleSuggestions("boss meeting", [], false, () => 0);
  const other = sampleSuggestions("boss meeting", first, false, () => 0);
  expect(new Set([...first, ...other].map((s) => s.id)).size).toBe(4);
  expect(first.every((s) => s.id.startsWith("expectations-"))).toBe(true);
  expect(sampleSuggestions("no matching words").length).toBe(2);
});

test("saving wording or urgency retains pair and action, and alternatives do not select an action", () => {
  let state = freshState(new Date(2026, 11, 13, 8));
  state.current.board = saveConcern(state.current.board, 0, "boss meeting", 7);
  const pair = sampleSuggestions("boss meeting");
  state = updateConcern(state, 0, {
    suggestions: pair,
    suggestionsFor: "boss meeting",
    chosenAction: pair[0].text,
  });
  const board = saveConcern(
    state.current.board,
    0,
    "boss meeting about changing rules",
    8,
  );
  expect(board[0]?.suggestions).toEqual(pair);
  expect(board[0]?.chosenAction).toBe(pair[0].text);
  const next = updateConcern(
    { ...state, current: { ...state.current, board } },
    0,
    { suggestions: sampleSuggestions(board[0]!.text, pair) },
  );
  expect(next.current.board[0]?.chosenAction).toBe(pair[0].text);
  expect(next.current.board[0]?.outcome).toBe("unanswered");
});

test("overnight assignment and calendar arithmetic use local duty days", () => {
  const before = createDay(new Date(2026, 11, 11, 2), 240);
  const after = createDay(new Date(2026, 11, 11, 5), 240);
  expect(before.date).toBe("2026-12-10");
  expect(after.date).toBe("2026-12-11");
  expect(new Date(before.nextBoundary).getHours()).toBe(4);
});

test("cutoff keeps immutable outcomes and notes, carries only high unfinished concerns once", () => {
  const initial = freshState(new Date(2026, 11, 10, 8));
  const outcomes: Outcome[] = [
    "unanswered",
    "unanswered",
    "unresolved",
    "unresolved",
    "solved",
    "solved",
    "moot",
    "moot",
  ];
  initial.current.board = outcomes.map((outcome, i) => ({
    ...makeConcern(`Concern ${i}`, i % 2 ? 6 : 5),
    outcome,
    note: `Note ${i}`,
    chosenAction: `Action ${i}`,
  }));
  const snapshot = JSON.stringify(initial);
  const next = reconcileDays(initial, new Date(2026, 11, 11, 8));
  expect(JSON.stringify(initial)).toBe(snapshot);
  expect(next.current.board.filter(Boolean)).toHaveLength(2);
  for (const slot of [1, 3]) {
    expect(next.current.board[slot]?.id).toBe(initial.current.board[slot]?.id);
    expect(next.current.board[slot]?.entryId).not.toBe(
      initial.current.board[slot]?.entryId,
    );
    expect(next.current.board[slot]?.chosenAction).toBe(`Action ${slot}`);
    expect(next.current.board[slot]?.outcome).toBe("unanswered");
    expect(next.current.board[slot]?.note).toBe("");
    expect(next.current.board[slot]?.previous?.note).toBe(`Note ${slot}`);
  }
  expect(next.history[0]).toEqual(initial.current);
  expect(reconcileDays(next, new Date(2026, 11, 11, 9))).toBe(next);
});

test("missed days make one historical snapshot and no invented daily boards", () => {
  const initial = freshState(new Date(2026, 11, 10, 8));
  initial.current.board = saveConcern(
    initial.current.board,
    5,
    "unfinished",
    9,
  );
  const next = reconcileDays(initial, new Date(2026, 11, 15, 8));
  expect(next.history.map((day) => day.date)).toEqual(["2026-12-10"]);
  expect(next.current.date).toBe("2026-12-15");
  expect(next.current.board[5]?.text).toBe("unfinished");
  expect(reconcileDays(next, new Date(2026, 11, 15, 9))).toBe(next);
});

test("all-eight carry-forward and replacement preserve the manual archive without reviving it", () => {
  const initial = freshState(new Date(2026, 11, 10, 8));
  initial.current.board = Array.from({ length: 8 }, (_, i) =>
    makeConcern(`Carried ${i}`, 7),
  );
  const next = reconcileDays(initial, new Date(2026, 11, 11, 8));
  expect(next.current.board.filter(Boolean)).toHaveLength(8);
  const archived = archiveConcern(next, 0);
  expect(archived.current.archived[0].concern.id).toBe(
    initial.current.board[0]?.id,
  );
  archived.current.board = saveConcern(
    archived.current.board,
    0,
    "Replacement concern",
    7,
  );
  const following = reconcileDays(archived, new Date(2026, 11, 12, 8));
  expect(following.current.board[0]?.text).toBe("Replacement concern");
  expect(following.history[1].archived[0].concern.text).toBe("Carried 0");
  expect(following.current.board.filter(Boolean)).toHaveLength(8);
});

test("cutoff changes preserve active boundary and never roll a duty date backward", () => {
  const initial = freshState(new Date(2026, 11, 10, 22));
  const changed = changeCutoff(initial, 240);
  expect(changed.current.nextBoundary).toBe(initial.current.nextBoundary);
  expect(reconcileDays(changed, new Date(2026, 11, 10, 23))).toBe(changed);
  const next = reconcileDays(changed, new Date(2026, 11, 11, 2));
  expect(next.current.date).toBe("2026-12-11");
  expect(new Date(next.current.nextBoundary).getHours()).toBe(4);
  expect(next.history[0]).toEqual(initial.current);
  const overnight = reconcileDays(next, new Date(2026, 11, 12, 2));
  expect(overnight).toBe(next);
});

test("daylight-saving boundaries follow the local calendar rather than a fixed 24 hours", () => {
  const previous = process.env.TZ;
  process.env.TZ = "America/New_York";
  try {
    const spring = createDay(new Date(2026, 2, 8, 12), 0);
    const autumn = createDay(new Date(2026, 10, 1, 12), 0);
    expect(spring.nextBoundary - spring.startedAt).toBe(23 * 60 * 60 * 1000);
    expect(autumn.nextBoundary - autumn.startedAt).toBe(25 * 60 * 60 * 1000);
  } finally {
    if (previous === undefined) delete process.env.TZ;
    else process.env.TZ = previous;
  }
});
