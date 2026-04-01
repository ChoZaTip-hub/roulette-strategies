/**
 * Play a short "falling coins" / coin drop sound using Web Audio API.
 * Used when the user wins (clicks a recommended number that hits).
 */
export function playChipsSound(): void {
  if (typeof window === "undefined") return;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return;

  const ctx = new Ctx();

  const playCoin = (delay: number, freq: number, gainVal: number, duration: number) => {
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();
    osc.connect(gainNode);
    gainNode.connect(ctx.destination);
    osc.type = "sine";
    osc.frequency.value = freq;
    const t = ctx.currentTime + delay;
    gainNode.gain.setValueAtTime(0, t);
    gainNode.gain.linearRampToValueAtTime(gainVal, t + 0.008);
    gainNode.gain.exponentialRampToValueAtTime(0.001, t + duration);
    osc.start(t);
    osc.stop(t + duration);
  };

  ctx.resume().then(() => {
    playCoin(0, 1320, 0.2, 0.12);
    playCoin(0.04, 1760, 0.15, 0.1);
    playCoin(0.09, 1180, 0.12, 0.14);
    playCoin(0.15, 1980, 0.1, 0.08);
  }).catch(() => {});
}

/**
 * Short “chips skittering” taps while animated chips roll across the table.
 * Staggered by index so hits feel scattered.
 */
export function playChipScatterSound(chipCount: number): void {
  if (typeof window === "undefined") return;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return;

  const ctx = new Ctx();
  const clamped = Math.min(18, Math.max(1, Math.floor(chipCount)));

  const tap = (delay: number, freq: number, gainVal: number, dur: number) => {
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();
    osc.connect(gainNode);
    gainNode.connect(ctx.destination);
    osc.type = "triangle";
    osc.frequency.value = freq;
    const t0 = ctx.currentTime + delay;
    gainNode.gain.setValueAtTime(0, t0);
    gainNode.gain.linearRampToValueAtTime(gainVal, t0 + 0.006);
    gainNode.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.start(t0);
    osc.stop(t0 + dur);
  };

  ctx.resume().then(() => {
    const base = 700 + Math.random() * 120;
    for (let i = 0; i < clamped; i++) {
      const stagger = i * 0.055 + Math.random() * 0.028;
      const f = base + i * 45 + (Math.random() - 0.5) * 80;
      tap(stagger, f, 0.09 + (i % 3) * 0.02, 0.045 + (i % 2) * 0.025);
      if (i % 4 === 2) tap(stagger + 0.018, f * 0.52, 0.06, 0.035);
    }
  }).catch(() => {});
}
