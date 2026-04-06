import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";

const RED_NUMBERS = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36];

function StaticBetChip({ amount, size = "sm" }: { amount: number; size?: "xs" | "sm" }) {
  const sizeClasses = size === "xs" ? "w-5 h-5 text-[10px]" : "w-6 h-6 sm:w-7 sm:h-7 text-xs";
  return (
    <div
      className={`bet-chip ${sizeClasses} rounded-full flex items-center justify-center flex-shrink-0`}
      aria-hidden
    >
      <span className="bet-chip-number">{amount}</span>
    </div>
  );
}

/** Non-interactive roulette layout matching play page styling; for decorative backgrounds. */
export function CtaRouletteTableBackdrop() {
  const { t } = useI18n();
  const rouletteOutside = {
    first12: t.play.rouletteFirst12,
    second12: t.play.rouletteSecond12,
    third12: t.play.rouletteThird12,
    low: t.play.rouletteLow,
    even: t.play.rouletteEven,
    odd: t.play.rouletteOdd,
    high: t.play.rouletteHigh,
  };

  const row3 = [3, 6, 9, 12, 15, 18, 21, 24, 27, 30, 33, 36];
  const row2 = [2, 5, 8, 11, 14, 17, 20, 23, 26, 29, 32, 35];
  const row1 = [1, 4, 7, 10, 13, 16, 19, 22, 25, 28, 31, 34];

  const recommendedNumbers = [14, 22, 22, 7, 31, 5];
  const chipsPerNumber = 1;

  const getCellColor = (num: number) => {
    if (num === 0) return "roulette-cell-green";
    return RED_NUMBERS.includes(num) ? "roulette-cell-red" : "roulette-cell-black";
  };

  const recommendedCountAt = (num: number) => recommendedNumbers.filter((n) => n === num).length;

  const renderCell = (num: number, extraClass = "") => {
    const recCount = recommendedCountAt(num);
    const chipTotal = chipsPerNumber * recCount;
    return (
      <div
        key={num}
        className={`roulette-cell ${getCellColor(num)} ${recCount > 0 ? "roulette-cell-recommended" : ""} ${extraClass} flex flex-col items-center justify-center gap-0.5 text-white font-bold text-sm sm:text-base select-none relative cursor-default`}
        aria-hidden
      >
        <span className="relative z-[1] drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)]">{num}</span>
        {recCount > 0 ? <StaticBetChip amount={chipTotal} size={num === 0 ? "xs" : "sm"} /> : null}
      </div>
    );
  };

  return (
    <div className="roulette-table-border w-full max-w-none rounded-md" aria-hidden>
      <div className="roulette-table rounded-sm p-1 sm:p-1.5">
        <div
          className="grid"
          style={{
            gridTemplateColumns: "minmax(1.8rem, 2.5rem) repeat(12, 1fr)",
            gridTemplateRows: "repeat(3, minmax(2.8rem, 1fr))",
          }}
        >
          {renderCell(0, "row-span-3")}
          {row3.map((num) => renderCell(num))}
          {row2.map((num) => renderCell(num))}
          {row1.map((num) => renderCell(num))}
        </div>

        <div className="grid grid-cols-3">
          <div className="flex items-center justify-center text-white/50 text-[10px] sm:text-xs font-semibold tracking-wider uppercase py-2 sm:py-2 border border-white/8">
            {rouletteOutside.first12}
          </div>
          <div className="flex items-center justify-center text-white/50 text-[10px] sm:text-xs font-semibold tracking-wider uppercase py-2 sm:py-2 border border-white/8">
            {rouletteOutside.second12}
          </div>
          <div className="flex items-center justify-center text-white/50 text-[10px] sm:text-xs font-semibold tracking-wider uppercase py-2 sm:py-2 border border-white/8">
            {rouletteOutside.third12}
          </div>
        </div>

        <div className="grid grid-cols-6">
          <div className="flex items-center justify-center text-white/50 text-[10px] sm:text-xs font-semibold py-1.5 sm:py-1.5 border border-white/8">
            {rouletteOutside.low}
          </div>
          <div className="flex items-center justify-center text-white/50 text-[10px] sm:text-xs font-semibold py-1.5 sm:py-1.5 border border-white/8">
            {rouletteOutside.even}
          </div>
          <div className="flex items-center justify-center py-1.5 sm:py-1.5 border border-white/8">
            <div className="w-3 h-3 rounded-sm bg-red-600 shadow-sm" />
          </div>
          <div className="flex items-center justify-center py-1.5 sm:py-1.5 border border-white/8">
            <div className="w-3 h-3 rounded-sm bg-gray-800 shadow-sm" />
          </div>
          <div className="flex items-center justify-center text-white/50 text-[10px] sm:text-xs font-semibold py-1.5 sm:py-1.5 border border-white/8">
            {rouletteOutside.odd}
          </div>
          <div className="flex items-center justify-center text-white/50 text-[10px] sm:text-xs font-semibold py-1.5 sm:py-1.5 border border-white/8">
            {rouletteOutside.high}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Scales the table down only when needed (never crops); keeps it centered so
 * top/bottom vs left/right margins can differ (letterboxing).
 */
export function CtaRouletteTableBackdropFitted({
  className = "",
}: {
  className?: string;
}) {
  const areaRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState<{ s: number; cw: number; ch: number }>({
    s: 1,
    cw: 0,
    ch: 0,
  });

  const { language } = useI18n();

  const update = useCallback(() => {
    const area = areaRef.current;
    const el = measureRef.current;
    if (!area || !el) return;
    const aw = area.clientWidth;
    const ah = area.clientHeight;
    if (aw < 1 || ah < 1) return;
    const cw = el.offsetWidth;
    const ch = el.offsetHeight;
    if (cw < 1 || ch < 1) return;
    const s = Math.min(1, aw / cw, ah / ch);
    setLayout((prev) =>
      Math.abs(prev.s - s) < 0.002 && prev.cw === cw && prev.ch === ch ? prev : { s, cw, ch },
    );
  }, []);

  useLayoutEffect(() => {
    const area = areaRef.current;
    const el = measureRef.current;
    if (!area) return;
    update();
    const ro = new ResizeObserver(() => update());
    ro.observe(area);
    if (el) ro.observe(el);
    return () => ro.disconnect();
  }, [update, language]);

  const { s, cw, ch } = layout;
  const ready = cw > 0 && ch > 0;

  return (
    <div
      ref={areaRef}
      className={`flex h-full min-h-0 w-full min-w-0 items-center justify-center ${className}`}
    >
      <div
        className="overflow-hidden"
        style={{
          width: ready ? cw * s : "100%",
          height: ready ? ch * s : "auto",
        }}
      >
        <div
          ref={measureRef}
          className="w-full"
          style={{
            transform: ready ? `scale(${s})` : undefined,
            transformOrigin: "top left",
          }}
        >
          <CtaRouletteTableBackdrop />
        </div>
      </div>
    </div>
  );
}
