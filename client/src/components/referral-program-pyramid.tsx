import { cn } from "@/lib/utils";
import { useI18n } from "@/lib/i18n";
import { getReferralPyramidStrings } from "@/lib/referral-pyramid-i18n";

const LEVEL_WIDTHS = ["w-[58%] max-w-md", "w-[70%] max-w-lg", "w-[84%] max-w-xl", "w-full"];

type PyramidLevel = {
  title: string;
  percent?: string;
  ladder?: string;
  desc: string;
  extra?: string;
};

export function ReferralProgramPyramid() {
  const { language } = useI18n();
  const p = getReferralPyramidStrings(language);

  const levels: PyramidLevel[] = [
    {
      title: p.level4Title,
      percent: p.level4Percent,
      desc: p.level4Desc,
    },
    {
      title: p.level3Title,
      percent: p.level3Percent,
      desc: p.level3Desc,
    },
    {
      title: p.level2Title,
      percent: p.level2Percent,
      desc: p.level2Desc,
    },
    {
      title: p.levelDirectTitle,
      ladder: p.levelDirectLadder,
      desc: p.levelDirectDesc,
      extra: p.levelDirectAdmin,
    },
  ];

  return (
    <div
      className="rounded-xl border border-amber-500/20 bg-gradient-to-b from-amber-500/5 via-transparent to-muted/20 overflow-hidden"
      data-testid="referral-program-pyramid"
    >
      <div className="px-3 sm:px-4 py-3 text-center border-b border-border/60 bg-muted/20">
        <h3 className="font-display font-bold text-sm sm:text-base tracking-wide text-foreground">{p.title}</h3>
        <p className="text-xs text-muted-foreground mt-1 leading-snug">{p.subtitle}</p>
      </div>
      <div className="flex flex-col items-center gap-1.5 py-4 px-2 sm:px-4">
        {levels.map((lvl, i) => (
          <div
            key={lvl.title}
            className={cn(
              LEVEL_WIDTHS[i],
              "rounded-lg border border-amber-500/25 bg-card/80 backdrop-blur-sm shadow-sm",
              "px-2.5 sm:px-4 py-2.5 sm:py-3 text-center transition-colors hover:border-amber-500/40",
            )}
          >
            <p className="text-[10px] sm:text-xs font-medium text-muted-foreground uppercase tracking-wider">
              {lvl.title}
            </p>
            {lvl.ladder ? (
              <p className="mt-1 text-base sm:text-lg font-bold font-display text-amber-600 dark:text-amber-400 tabular-nums tracking-tight">
                {lvl.ladder}
              </p>
            ) : (
              <p className="mt-1 text-lg sm:text-xl font-bold font-display text-amber-600 dark:text-amber-400 tabular-nums">
                {lvl.percent}
              </p>
            )}
            <p className="mt-1.5 text-[11px] sm:text-xs text-muted-foreground leading-relaxed">{lvl.desc}</p>
            {lvl.extra ? (
              <p className="mt-1.5 text-[10px] sm:text-xs text-muted-foreground/90 leading-relaxed border-t border-border/40 pt-2">
                {lvl.extra}
              </p>
            ) : null}
          </div>
        ))}
      </div>
      <p className="text-[10px] sm:text-xs text-center text-muted-foreground px-3 pb-3 pt-1 border-t border-border/50 leading-relaxed">
        {p.footer}
      </p>
    </div>
  );
}
