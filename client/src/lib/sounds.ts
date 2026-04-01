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
