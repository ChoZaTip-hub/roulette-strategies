/**
 * Единый фон: размытые летающие фишки (public/poker-chip-bg.png).
 * Ренерится один раз в <main> (fixed) — одно «полотно» на всех страницах и при скролле.
 */
/** durationSec — секунды цикла (на мобильных в CSS умножается на коэффициент ~0.52 = быстрее ~2×) */
const CHIPS: Array<{
  top: string;
  left: string;
  size: number;
  durationSec: number;
  delay: string;
  blurClass: string;
  opacityClass: string;
  anim: string;
}> = [
  { top: "6%", left: "72%", size: 112, durationSec: 34, delay: "0s", blurClass: "floating-poker-chips__blur-md", opacityClass: "opacity-[0.44]", anim: "floating-poker-chips__anim-a" },
  { top: "38%", left: "82%", size: 148, durationSec: 42, delay: "-6s", blurClass: "floating-poker-chips__blur-lg", opacityClass: "opacity-[0.38]", anim: "floating-poker-chips__anim-b" },
  { top: "68%", left: "58%", size: 98, durationSec: 30, delay: "-3s", blurClass: "floating-poker-chips__blur-sm", opacityClass: "opacity-[0.46]", anim: "floating-poker-chips__anim-c" },
  { top: "12%", left: "18%", size: 82, durationSec: 38, delay: "-14s", blurClass: "floating-poker-chips__blur-md", opacityClass: "opacity-[0.40]", anim: "floating-poker-chips__anim-b" },
  { top: "52%", left: "6%", size: 126, durationSec: 46, delay: "-9s", blurClass: "floating-poker-chips__blur-lg", opacityClass: "opacity-[0.36]", anim: "floating-poker-chips__anim-a" },
  { top: "28%", left: "42%", size: 70, durationSec: 28, delay: "-20s", blurClass: "floating-poker-chips__blur-sm", opacityClass: "opacity-[0.48]", anim: "floating-poker-chips__anim-c" },
  { top: "78%", left: "88%", size: 92, durationSec: 36, delay: "-11s", blurClass: "floating-poker-chips__blur-md", opacityClass: "opacity-[0.39]", anim: "floating-poker-chips__anim-a" },
];

export function FloatingPokerChips() {
  return (
    <div className="floating-poker-chips pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden>
      {CHIPS.map((c, i) => (
        <div
          key={i}
          className={`floating-poker-chips__chip ${c.blurClass} ${c.opacityClass} ${c.anim}`}
          style={{
            top: c.top,
            left: c.left,
            ["--chip-size" as string]: `${c.size}px`,
            ["--chip-duration" as string]: String(c.durationSec),
            animationDelay: c.delay,
          }}
        >
          <img src="/poker-chip-bg.png" alt="" className="h-full w-full select-none rounded-full object-cover" draggable={false} />
        </div>
      ))}
    </div>
  );
}
