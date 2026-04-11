/**
 * Russian noun «юнит» after a cardinal numeral (e.g. 1 юнит, 2 юнита, 5 юнитов).
 * Does not handle compound numerals with «один/два» — only the digit form shown in UI.
 */
export function ruUnitsNounAfterNumber(n: number): string {
  const x = Math.abs(Math.trunc(Number(n)));
  if (!Number.isFinite(x)) return "юнитов";
  const mod10 = x % 10;
  const mod100 = x % 100;
  if (mod10 === 1 && mod100 !== 11) return "юнит";
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return "юнита";
  return "юнитов";
}

export function unitsLabelForCount(count: number, language: string | undefined, fallbackWord: string): string {
  if (language === "ru") return ruUnitsNounAfterNumber(count);
  return fallbackWord;
}
