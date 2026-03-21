/**
 * Единый фон: размытые летающие фишки (public/poker-chip-bg.png).
 * Ренерится один раз в <main> (fixed) — одно «полотно» на всех страницах и при скролле.
 */
const CHIPS: Array<{
  top: string;
  left: string;
  size: number;
  duration: string;
  delay: string;
  blurClass: string;
  opacityClass: string;
  anim: string;
}> = [
  { top: "6%", left: "72%", size: 112, duration: "34s", delay: "0s", blurClass: "floating-poker-chips__blur-md", opacityClass: "opacity-[0.32]", anim: "floating-poker-chips__anim-a" },
  { top: "38%", left: "82%", size: 148, duration: "42s", delay: "-6s", blurClass: "floating-poker-chips__blur-lg", opacityClass: "opacity-[0.26]", anim: "floating-poker-chips__anim-b" },
  { top: "68%", left: "58%", size: 98, duration: "30s", delay: "-3s", blurClass: "floating-poker-chips__blur-sm", opacityClass: "opacity-[0.34]", anim: "floating-poker-chips__anim-c" },
  { top: "12%", left: "18%", size: 82, duration: "38s", delay: "-14s", blurClass: "floating-poker-chips__blur-md", opacityClass: "opacity-[0.28]", anim: "floating-poker-chips__anim-b" },
  { top: "52%", left: "6%", size: 126, duration: "46s", delay: "-9s", blurClass: "floating-poker-chips__blur-lg", opacityClass: "opacity-[0.24]", anim: "floating-poker-chips__anim-a" },
  { top: "28%", left: "42%", size: 70, duration: "28s", delay: "-20s", blurClass: "floating-poker-chips__blur-sm", opacityClass: "opacity-[0.36]", anim: "floating-poker-chips__anim-c" },
  { top: "78%", left: "88%", size: 92, duration: "36s", delay: "-11s", blurClass: "floating-poker-chips__blur-md", opacityClass: "opacity-[0.27]", anim: "floating-poker-chips__anim-a" },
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
            width: c.size,
            height: c.size,
            animationDuration: c.duration,
            animationDelay: c.delay,
          }}
        >
          <img src="/poker-chip-bg.png" alt="" className="h-full w-full select-none rounded-full object-cover" draggable={false} />
        </div>
      ))}
    </div>
  );
}
