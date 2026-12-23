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
function knock(audio: AudioContext) {
  const buffer = audio.createBuffer(
    1,
    Math.ceil(audio.sampleRate * 0.12),
    audio.sampleRate,
  );
  const data = buffer.getChannelData(0);
  for (let j = 0; j < data.length; j++) {
    const t = j / audio.sampleRate;
    data[j] =
      0.2 *
      (1 - Math.exp(-t * 3500)) *
      Math.exp(-t * 48) *
      (Math.sin(t * 1220) +
        0.55 * Math.sin(t * 2740) +
        0.32 * Math.sin(t * 4560) +
        0.9 * Math.exp(-t * 260) * Math.sin(j * j * 17));
  }
  for (const delay of [0, 0.155]) {
    const source = audio.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = delay ? 1.08 : 1;
    source.connect(audio.destination);
    source.start(audio.currentTime + delay);
  }
}
export function fx(i: number) {
  if (i === 5) {
    if (!ctx || document.hidden) return;
    const o = ctx.createOscillator(),
      a = ctx.createGain(),
      t = ctx.currentTime;
    o.frequency.setValueAtTime(480, t);
    [880, 480, 880, 480].forEach((f, j) =>
      o.frequency.linearRampToValueAtTime(f, t + 0.32 * (j + 1)),
    );
    a.gain.setValueAtTime(0, t);
    a.gain.linearRampToValueAtTime(0.055, t + 0.08);
    a.gain.setValueAtTime(0.055, t + 1.08);
    a.gain.linearRampToValueAtTime(0, t + 1.28);
    o.connect(a).connect(ctx.destination);
    o.start(t);
    o.stop(t + 1.29);
    return;
  }
  if (i === 0 && ctx && !document.hidden) {
    knock(ctx);
    play(784, 0.29, 0.018);
    return;
  }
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
