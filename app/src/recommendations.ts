import { library } from "./recommendation-library";
export type Suggestion = { id: string; category: string; text: string };
export const normalize = (text: string) =>
  text
    .toLocaleLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()
    .replace(/\s+/g, " ");
export function candidates(text: string, general = false): Suggestion[] {
  const words = ` ${normalize(text)} `;
  const fallback = library.find(
    (category) => category.triggers.length === 0,
  )!.suggestions;
  const matches = general
    ? []
    : library
        .filter((category) =>
          category.triggers.some((trigger) =>
            words.includes(` ${normalize(trigger)} `),
          ),
        )
        .flatMap((category) => category.suggestions);
  const pool = [...new Map(matches.map((item) => [item.id, item])).values()];
  return pool.length >= 2
    ? pool
    : [
        ...pool,
        ...fallback.filter(
          (item) => !pool.some((other) => other.id === item.id),
        ),
      ];
}
export function sampleSuggestions(
  text: string,
  previous: Suggestion[] = [],
  general = false,
  random = Math.random,
): Suggestion[] {
  const pool = candidates(text, general);
  const alternatives = pool.filter(
    (item) => !previous.some((old) => old.id === item.id),
  );
  const available = [...(alternatives.length >= 2 ? alternatives : pool)];
  return Array.from(
    { length: 2 },
    () =>
      available.splice(
        Math.min(
          available.length - 1,
          Math.floor(Math.max(0, random()) * available.length),
        ),
        1,
      )[0],
  );
}
