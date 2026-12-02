export function playGentleChime(type: 'checkin' | 'complete'): void {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const notes = type === 'checkin' ? [440, 554.37] : [440, 554.37, 659.25];

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.22);

      const start = now + idx * 0.22;
      const peak = start + 0.08;
      const end = start + 0.9;

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.08, peak);
      gain.gain.exponentialRampToValueAtTime(0.0001, end);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(start);
      osc.stop(end + 0.05);
    });

    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 2000);
  } catch {
    // Web Audio API blocked or unavailable; silently ignore
  }
}
