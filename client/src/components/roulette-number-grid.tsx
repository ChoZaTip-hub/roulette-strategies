import { useI18n, chipsWordRu } from "@/lib/i18n";
import { fifteenModeCellHighlight, getNumberColor } from "@shared/schema";

export function RouletteNumber({ num, size = "md" }: { num: number; size?: "sm" | "md" | "lg" }) {
  const color = getNumberColor(num);
  const sizeClasses = {
    sm: "h-6 w-6 text-xs",
    md: "h-8 w-8 text-sm",
    lg: "h-10 w-10 text-base",
  };

  return (
    <div
      className={`${sizeClasses[size]} rounded-full flex items-center justify-center font-bold text-white shrink-0 relative ${
        color === "red" ? "bg-red-700" : color === "black" ? "bg-gray-900 dark:bg-gray-800" : "bg-green-700"
      }`}
      data-testid={`roulette-number-${num}`}
    >
      {num}
    </div>
  );
}

function BetChip({ amount, size = "sm" }: { amount: number; size?: "xs" | "sm" }) {
  const { t, language } = useI18n();
  const sizeClasses = size === "xs" ? "w-5 h-5 text-[10px]" : "w-6 h-6 sm:w-7 sm:h-7 text-xs";
  const chipTitle =
    language === "ru" ? `${amount} ${chipsWordRu(amount)}` : `${amount} ${t.play.chips}`;
  return (
    <div
      className={`bet-chip ${sizeClasses} rounded-full flex items-center justify-center shrink-0`}
      title={chipTitle}
    >
      <span className="bet-chip-number">{amount}</span>
    </div>
  );
}

export type RouletteOutsideLabels = {
  first12: string;
  second12: string;
  third12: string;
  low: string;
  even: string;
  odd: string;
  high: string;
};

export function RouletteNumberGrid({
  onSelect,
  disabled,
  recommendedNumbers = [],
  chipsPerNumber = 1,
  lastInputNumber,
  highlightedText,
  rouletteOutside,
  fifteenMode = false,
  fifteenAnchorIndex = 0,
  compact = false,
  showOutsideBets = true,
  showHighlightLegend = true,
}: {
  onSelect: (n: number) => void;
  disabled: boolean;
  recommendedNumbers?: number[];
  chipsPerNumber?: number;
  lastInputNumber?: number | null;
  highlightedText?: string;
  rouletteOutside: RouletteOutsideLabels;
  fifteenMode?: boolean;
  fifteenAnchorIndex?: number;
  /** Tighter layout for Telegram mini app */
  compact?: boolean;
  showOutsideBets?: boolean;
  showHighlightLegend?: boolean;
}) {
  const redNumbers = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36];

  const row3 = [3, 6, 9, 12, 15, 18, 21, 24, 27, 30, 33, 36];
  const row2 = [2, 5, 8, 11, 14, 17, 20, 23, 26, 29, 32, 35];
  const row1 = [1, 4, 7, 10, 13, 16, 19, 22, 25, 28, 31, 34];

  const getCellColor = (num: number) => {
    if (num === 0) return "roulette-cell-green";
    return redNumbers.includes(num) ? "roulette-cell-red" : "roulette-cell-black";
  };

  const recommendedCountAt = (num: number) => recommendedNumbers.filter((n) => n === num).length;

  const recommendClassForCell = (num: number, recCount: number): string => {
    if (recCount <= 0) return "";
    if (fifteenMode && recommendedNumbers.length > 0) {
      const tier = fifteenModeCellHighlight(num, recommendedNumbers, fifteenAnchorIndex);
      if (tier === "primary") return "roulette-cell-fifteen-primary";
      if (tier === "secondary") return "roulette-cell-fifteen-secondary";
    }
    return "roulette-cell-recommended";
  };

  const cellTextClass = compact ? "text-xs font-bold" : "text-sm sm:text-base font-bold";

  const renderCell = (num: number, extraClass = "") => {
    const recCount = recommendedCountAt(num);
    const chipTotal = chipsPerNumber * recCount;
    const recClass = recommendClassForCell(num, recCount);
    return (
      <button
        key={num}
        type="button"
        onClick={() => onSelect(num)}
        disabled={disabled}
        className={`roulette-cell ${getCellColor(num)} ${recClass} ${lastInputNumber === num ? "roulette-cell-flash" : ""} ${extraClass} flex flex-col items-center justify-center gap-0.5 text-white ${cellTextClass} select-none disabled:opacity-50 disabled:cursor-not-allowed relative`}
        data-testid={`button-input-${num}`}
      >
        <span className="relative z-1 drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)]">{num}</span>
        {recCount > 0 && <BetChip amount={chipTotal} size={num === 0 ? "xs" : "sm"} />}
      </button>
    );
  };

  const gridStyle = compact
    ? {
        gridTemplateColumns: "minmax(1.5rem, 2rem) repeat(12, 1fr)",
        gridTemplateRows: "repeat(3, minmax(2.25rem, 1fr))",
      }
    : {
        gridTemplateColumns: "minmax(1.8rem, 2.5rem) repeat(12, 1fr)",
        gridTemplateRows: "repeat(3, minmax(2.8rem, 1fr))",
      };

  return (
    <div
      className={`roulette-table-border rounded-md ${compact ? "roulette-table-compact" : ""}`}
      data-testid="roulette-table"
    >
      <div className={`roulette-table rounded-sm ${compact ? "p-1.5" : "p-2 sm:p-4"}`}>
        <div className="grid" style={gridStyle}>
          {renderCell(0, "row-span-3")}
          {row3.map((num) => renderCell(num))}
          {row2.map((num) => renderCell(num))}
          {row1.map((num) => renderCell(num))}
        </div>

        {showOutsideBets ? (
          <>
            <div className="grid grid-cols-3">
              <div className="flex items-center justify-center text-white/50 text-[9px] sm:text-xs font-semibold tracking-wider uppercase py-1.5 sm:py-2 border border-white/8">
                {rouletteOutside.first12}
              </div>
              <div className="flex items-center justify-center text-white/50 text-[9px] sm:text-xs font-semibold tracking-wider uppercase py-1.5 sm:py-2 border border-white/8">
                {rouletteOutside.second12}
              </div>
              <div className="flex items-center justify-center text-white/50 text-[9px] sm:text-xs font-semibold tracking-wider uppercase py-1.5 sm:py-2 border border-white/8">
                {rouletteOutside.third12}
              </div>
            </div>

            <div className="grid grid-cols-6">
              <div className="flex items-center justify-center text-white/50 text-[9px] sm:text-xs font-semibold py-1 border border-white/8">
                {rouletteOutside.low}
              </div>
              <div className="flex items-center justify-center text-white/50 text-[9px] sm:text-xs font-semibold py-1 border border-white/8">
                {rouletteOutside.even}
              </div>
              <div className="flex items-center justify-center py-1 border border-white/8">
                <div className="w-2.5 h-2.5 rounded-sm bg-red-600 shadow-xs" />
              </div>
              <div className="flex items-center justify-center py-1 border border-white/8">
                <div className="w-2.5 h-2.5 rounded-sm bg-gray-800 shadow-xs" />
              </div>
              <div className="flex items-center justify-center text-white/50 text-[9px] sm:text-xs font-semibold py-1 border border-white/8">
                {rouletteOutside.odd}
              </div>
              <div className="flex items-center justify-center text-white/50 text-[9px] sm:text-xs font-semibold py-1 border border-white/8">
                {rouletteOutside.high}
              </div>
            </div>
          </>
        ) : null}

        {showHighlightLegend && recommendedNumbers.length > 0 && !fifteenMode && highlightedText ? (
          <div className="mt-2 flex items-center gap-2 px-1">
            <div className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            <span className="text-amber-300/80 text-[10px] sm:text-xs font-medium tracking-wide">{highlightedText}</span>
          </div>
        ) : null}
      </div>
    </div>
  );
}
