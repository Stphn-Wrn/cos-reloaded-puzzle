// Petits effets sonores synthétisés, réglés sur le volume d'interface de Foundry.
let context = null;

function volume() {
  const level = Number(game.settings.get("core", "globalInterfaceVolume"));
  if (Number.isNaN(level)) {
    return 0.5;
  }
  return level;
}

function audio() {
  if (volume() <= 0) {
    return null;
  }
  if (!context) {
    context = new AudioContext();
  }
  if (context.state === "suspended") {
    context.resume();
  }
  return context;
}

function tone(frequency, duration, type, gainLevel, delay = 0) {
  const ctx = audio();
  if (!ctx) {
    return;
  }
  const start = ctx.currentTime + delay;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(gainLevel * volume(), start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain).connect(ctx.destination);
  oscillator.start(start);
  oscillator.stop(start + duration);
}

function noise(duration, gainLevel, lowpass) {
  const ctx = audio();
  if (!ctx) {
    return;
  }
  const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * duration), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  }
  const source = ctx.createBufferSource();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();
  source.buffer = buffer;
  filter.type = "lowpass";
  filter.frequency.value = lowpass;
  gain.gain.value = gainLevel * volume();
  source.connect(filter).connect(gain).connect(ctx.destination);
  source.start();
}

const NOTES = [262, 294, 330, 349, 392, 440, 494, 523];

export const SFX = {
  emerge() {
    tone(90, 0.5, "sine", 0.3);
    noise(0.4, 0.2, 600);
  },
  sink() {
    tone(70, 0.4, "sine", 0.2);
  },
  lit(step) {
    const note = NOTES[(step - 1) % NOTES.length];
    tone(note, 0.7, "sine", 0.3);
    tone(note * 2, 0.4, "triangle", 0.06);
  },
  failed() {
    tone(220, 0.5, "sawtooth", 0.12);
    tone(196, 0.5, "sawtooth", 0.12, 0.25);
    tone(147, 0.9, "sawtooth", 0.12, 0.5);
  },
  gargoyles() {
    noise(2.5, 0.7, 180);
  },
  shock() {
    noise(0.25, 0.5, 6000);
    tone(1200, 0.15, "sawtooth", 0.1);
  },
  lightning() {
    noise(1.8, 0.9, 2500);
  },
  unlocked() {
    [523, 659, 784, 1046].forEach((note, index) => tone(note, 1.2, "sine", 0.2, index * 0.15));
  },
  forced() {
    noise(1, 0.6, 400);
  }
};
