import { useMemo } from "react";
import { CircleDot } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useI18n, chipsWordRu } from "@/lib/i18n";
import { getNumberColor } from "@shared/schema";

const RED_NUMBERS = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36];

function pickFiveRandomNumbers(): number[] {
  const pool = Array.from({ length: 36 }, (_, i) => i + 1);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, 5).sort((a, b) => a - b);
}

function DemoRouletteNumber({ num, size = "lg" }: { num: number; size?: "sm" | "md" | "lg" }) {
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
      aria-hidden
    >
      {num}
    </div>
  );
}

function DemoBetChip({ amount, size = "sm" }: { amount: number; size?: "xs" | "sm" }) {
  const { t, language } = useI18n();
  const sizeClasses = size === "xs" ? "w-5 h-5 text-[10px]" : "w-6 h-6 sm:h-7 sm:w-7 text-xs";
  const chipTitle =
    language === "ru" ? `${amount} ${chipsWordRu(amount)}` : `${amount} ${t.play.chips}`;
  return (
    <div
      className={`bet-chip ${sizeClasses} rounded-full flex items-center justify-center shrink-0`}
      title={chipTitle}
      aria-hidden
    >
      <span className="bet-chip-number">{amount}</span>
    </div>
  );
}

function ReadOnlyRouletteGrid({
  recommendedNumbers,
  chipsPerNumber,
  highlightedText,
  rouletteOutside,
}: {
  recommendedNumbers: number[];
  chipsPerNumber: number;
  highlightedText: string;
  rouletteOutside: {
    first12: string;
    second12: string;
    third12: string;
    low: string;
    even: string;
    odd: string;
    high: string;
  };
}) {
  const row3 = [3, 6, 9, 12, 15, 18, 21, 24, 27, 30, 33, 36];
  const row2 = [2, 5, 8, 11, 14, 17, 20, 23, 26, 29, 32, 35];
  const row1 = [1, 4, 7, 10, 13, 16, 19, 22, 25, 28, 31, 34];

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
        className={`roulette-cell ${getCellColor(num)} ${recCount > 0 ? "roulette-cell-recommended" : ""} ${extraClass} flex flex-col items-center justify-center gap-0.5 text-white font-bold text-sm sm:text-base select-none relative pointer-events-none`}
      >
        <span className="relative z-1 drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)]">{num}</span>
        {recCount > 0 ? <DemoBetChip amount={chipTotal} size={num === 0 ? "xs" : "sm"} /> : null}
      </div>
    );
  };

  return (
    <div className="roulette-table-border w-full rounded-none rounded-b-xl border-x-0" data-testid="how-it-works-demo-table">
      <div className="roulette-table w-full rounded-sm p-2 sm:p-4">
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
            <div className="w-3 h-3 rounded-sm bg-red-600 shadow-xs" />
          </div>
          <div className="flex items-center justify-center py-1.5 sm:py-1.5 border border-white/8">
            <div className="w-3 h-3 rounded-sm bg-gray-800 shadow-xs" />
          </div>
          <div className="flex items-center justify-center text-white/50 text-[10px] sm:text-xs font-semibold py-1.5 sm:py-1.5 border border-white/8">
            {rouletteOutside.odd}
          </div>
          <div className="flex items-center justify-center text-white/50 text-[10px] sm:text-xs font-semibold py-1.5 sm:py-1.5 border border-white/8">
            {rouletteOutside.high}
          </div>
        </div>

        {recommendedNumbers.length > 0 && highlightedText ? (
          <div className="mt-3 flex items-center gap-2 px-1">
            <div className="w-2 h-2 rounded-full bg-amber-400 shrink-0" aria-hidden />
            <span className="text-amber-300/80 text-xs font-medium tracking-wide">{highlightedText}</span>
          </div>
        ) : null}
      </div>
    </div>
  );
}

/**
 * Non-interactive play-style preview for the home “How it works” section.
 * Five random distinct numbers (1–36), synced between the recommendation row and table highlights.
 */
export function HowItWorksTableDemo() {
  const { t, language } = useI18n();
  const recommended = useMemo(() => pickFiveRandomNumbers(), []);
  const chipsPerNumber = 1;

  const rouletteOutside = {
    first12: t.play.rouletteFirst12,
    second12: t.play.rouletteSecond12,
    third12: t.play.rouletteThird12,
    low: t.play.rouletteLow,
    even: t.play.rouletteEven,
    odd: t.play.rouletteOdd,
    high: t.play.rouletteHigh,
  };

  const totalChips = chipsPerNumber * recommended.length;

  return (
    <div className="home-how-it-works-demo pointer-events-none select-none w-full space-y-0">
      <Card className="casino-border-glow w-full rounded-t-xl rounded-b-none border-x-0 border-b text-left shadow-sm">
        <CardHeader className="px-3 sm:px-5 pb-2 sm:pb-3 pt-3 sm:pt-5">
          <CardTitle className="text-sm sm:text-base flex items-center gap-2 flex-wrap">
            <CircleDot className="h-4 w-4 text-amber-500 shrink-0" />
            <span className="font-display tracking-wide">{t.play.recommendedNumbers}</span>
            <Badge variant="secondary" className="ml-1">
              {recommended.length}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="px-3 sm:px-5 pb-3 sm:pb-5">
          <div className="flex flex-wrap gap-1.5 sm:gap-2">
            {recommended.map((n, i) => (
              <DemoRouletteNumber key={`${i}-${n}`} num={n} size="lg" />
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2 sm:gap-4 mt-3 pt-3 border-t border-border/50 text-xs sm:text-sm text-muted-foreground">
            <span>
              {t.play.betSize} <strong className="text-foreground">{chipsPerNumber}</strong>{" "}
              {language === "ru" ? chipsWordRu(chipsPerNumber) + " " + t.play.betEach : t.play.betEach}
            </span>
            <span className="text-border">|</span>
            <span>
              {t.play.total}:{" "}
              <strong className="text-foreground">{totalChips}</strong>{" "}
              {language === "ru" ? chipsWordRu(totalChips) : t.play.chips}
            </span>
          </div>
        </CardContent>
      </Card>

      <div className="w-full px-3 sm:px-5 pt-1 sm:pt-2">
        <h2 className="text-base sm:text-lg font-display font-semibold tracking-wide mb-2 sm:mb-3">
          {t.play.enterWinningNumber}
        </h2>
        <ReadOnlyRouletteGrid
          recommendedNumbers={recommended}
          chipsPerNumber={chipsPerNumber}
          highlightedText={t.play.highlightedRecommended}
          rouletteOutside={rouletteOutside}
        />
      </div>
    </div>
  );
}
