export type Concern = {
  id: string;
  text: string;
  score: number;
  outcome: "unanswered";
};
export type Board = (Concern | null)[];
export const emptyBoard = (): Board => Array.from({ length: 8 }, () => null);
function createConcernId(): string {
  // Unlike randomUUID(), getRandomValues() also works on HTTP LAN previews.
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
          id: item?.id ?? createConcernId(),
          text: text.trim(),
          score,
          outcome: item?.outcome ?? "unanswered",
        }
      : item,
  );
}
