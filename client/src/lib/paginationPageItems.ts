/** Page numbers with gaps for ellipsis rendering (1-based). */
export function paginationPageItems(current: number, totalPages: number): (number | "gap")[] {
  if (totalPages <= 1) return [];
  if (totalPages <= 9) return Array.from({ length: totalPages }, (_, i) => i + 1);
  const set = new Set<number>([1, totalPages, current, current - 1, current + 1]);
  Array.from(set).forEach((p) => {
    if (p < 1 || p > totalPages) set.delete(p);
  });
  const sorted = Array.from(set).sort((a, b) => a - b);
  const out: (number | "gap")[] = [];
  let prev = 0;
  for (const p of sorted) {
    if (prev > 0 && p - prev > 1) out.push("gap");
    out.push(p);
    prev = p;
  }
  return out;
}
