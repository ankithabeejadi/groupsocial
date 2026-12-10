// Tiny WebAudio score + sound effects, and browser speech for the narrator. No network, no cost.
let ctx: AudioContext | null = null;
const getCtx = (): AudioContext => {
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  return (ctx ??= new AC());
};
export const unlockAudio = () => {
  const c = getCtx();
  if (c.state === "suspended") void c.resume();
};

const tone = (dest: AudioNode, freq: number, start: number, dur: number, type: OscillatorType, gain: number) => {
  const c = getCtx();
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, start);
  g.gain.setValueAtTime(0.0001, start);
  g.gain.exponentialRampToValueAtTime(gain, start + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  o.connect(g).connect(dest);
  o.start(start);
  o.stop(start + dur + 0.05);
};

const noise = (dest: AudioNode, start: number, dur: number, gain: number, f0: number, f1: number) => {
  const c = getCtx();
  const buf = c.createBuffer(1, Math.max(1, Math.floor(c.sampleRate * dur)), c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buf;
  const filt = c.createBiquadFilter();
  filt.type = "bandpass";
  filt.frequency.setValueAtTime(f0, start);
  filt.frequency.exponentialRampToValueAtTime(f1, start + dur);
  const g = c.createGain();
  g.gain.setValueAtTime(gain, start);
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  src.connect(filt).connect(g).connect(dest);
  src.start(start);
};

export class Score {
  private timer: number | undefined;
  private master: GainNode | null = null;

  start(mode: "major" | "minor", bpm: number) {
    this.stop();
    const c = getCtx();
    void c.resume();
    const master = c.createGain();
    master.gain.value = 0.06;
    master.connect(c.destination);
    this.master = master;
    const scale = mode === "major" ? [0, 2, 4, 7, 9, 12, 16] : [0, 3, 5, 7, 8, 12, 15];
    const bass = [0, 5, 7, 3];
    const root = 196;
    const beat = 60 / bpm / 2;
    let n = 0;
    this.timer = window.setInterval(() => {
      const t = c.currentTime + 0.05;
      const deg = scale[(n * 3 + (n >> 2)) % scale.length];
      tone(master, root * 2 ** (deg / 12), t, beat * 1.8, "triangle", 0.5);
      if (n % 4 === 0) tone(master, (root / 2) * 2 ** (bass[(n >> 2) % 4] / 12), t, beat * 3.6, "sine", 0.9);
      n++;
    }, beat * 1000);
  }

  stop() {
    if (this.timer) window.clearInterval(this.timer);
    this.timer = undefined;
    this.master?.disconnect();
    this.master = null;
  }
}

export const playSfx = (kind?: string) => {
  if (!kind || kind === "none") return;
  const c = getCtx();
  void c.resume();
  const out = c.createGain();
  out.gain.value = 0.5;
  out.connect(c.destination);
  const t = c.currentTime + 0.05;
  switch (kind) {
    case "boom": tone(out, 70, t, 0.9, "sine", 1); noise(out, t, 0.6, 0.6, 400, 60); break;
    case "crash": noise(out, t, 0.8, 0.9, 3000, 300); tone(out, 120, t, 0.5, "sawtooth", 0.4); break;
    case "splash": noise(out, t, 0.7, 0.7, 1500, 4000); break;
    case "whoosh": noise(out, t, 0.6, 0.6, 300, 3500); break;
    case "ding": tone(out, 1318, t, 0.9, "sine", 0.8); tone(out, 1976, t + 0.02, 0.7, "sine", 0.3); break;
    case "tada": [523, 659, 784, 1046].forEach((f, i) => tone(out, f, t + i * 0.12, 0.5, "triangle", 0.7)); break;
    case "sad_trombone": [311, 294, 277, 233].forEach((f, i) => tone(out, f, t + i * 0.28, i === 3 ? 1.1 : 0.3, "sawtooth", 0.35)); break;
    case "spooky": tone(out, 110, t, 1.6, "sine", 0.8); tone(out, 116, t, 1.6, "sine", 0.8); break;
  }
};

const pickVoice = (): SpeechSynthesisVoice | undefined => {
  const voices = window.speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith("en"));
  const prefs = [/google uk english male/i, /daniel/i, /google us english/i, /samantha/i, /alex/i, /natural|neural/i];
  for (const p of prefs) {
    const v = voices.find((x) => p.test(x.name));
    if (v) return v;
  }
  return voices[0];
};

/** Returns false if speech isn't available (caller falls back to a timer). */
export const speak = (
  text: string,
  cb: { onend: () => void; onboundary?: (charIndex: number) => void },
): boolean => {
  if (!("speechSynthesis" in window)) return false;
  const synth = window.speechSynthesis;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  const v = pickVoice();
  if (v) {
    u.voice = v;
    u.lang = v.lang;
  }
  u.rate = 1.03;
  u.pitch = 0.95;
  u.onend = cb.onend;
  u.onerror = cb.onend;
  u.onboundary = (e) => cb.onboundary?.(e.charIndex);
  synth.speak(u);
  return true;
};

export const cancelSpeech = () => {
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
};
