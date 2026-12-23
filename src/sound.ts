let ctx: AudioContext | undefined,
  note = 0;
export function wake() {
  if (window.AudioContext) {
    ctx ??= new AudioContext();
    void ctx.resume();
  }
}
function play(f: number, t: number, v = 0.05) {
  if (!ctx || document.hidden) return;
  const o = ctx.createOscillator(),
    a = ctx.createGain(),
    s = ctx.currentTime + t;
  o.type = "triangle";
  o.frequency.value = f;
  a.gain.setValueAtTime(v, s);
  a.gain.exponentialRampToValueAtTime(0.0001, s + 0.35);
  o.connect(a).connect(ctx.destination);
  o.start(s);
  o.stop(s + 0.36);
}
export function fx(i: number) {
  [
    [523, 784],
    [880, 1175],
    [170, 225],
    [523, 659, 784, 1046],
    [220, 147],
  ][i].forEach((f, k) => play(f, k * 0.09));
}
export function music() {
  const f = [
    262, 330, 392, 0, 440, 392, 330, 0, 294, 330, 262, 0, 196, 220, 262, 0,
  ][note++ % 16];
  if (f) play(f, 0, 0.026);
}
