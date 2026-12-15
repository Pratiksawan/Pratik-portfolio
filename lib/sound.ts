let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx?.state === "suspended") {
    void audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

/**
 * Tactile mechanical micro-click synthesized via Web Audio.
 * Plays only when explicitly triggered and sound is enabled.
 */
export function playTactileClick(enabled = true, pitch = 620): void {
  if (!enabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(pitch, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.035);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.045);
  } catch {
    // Ignore audio context blocks in restricted environments
  }
}

export function playSwitchThock(enabled = true): void {
  if (!enabled) return;
  playTactileClick(true, 340);
  setTimeout(() => playTactileClick(true, 880), 18);
}

/**
 * Soft relay click + motor spool hum when the résumé printer powers up.
 */
export function playPrinterPowerUp(enabled = true): void {
  if (!enabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Relay switch latch
    playTactileClick(true, 520);

    // Gentle brushless motor spin-up hum (low-pass filtered triangle)
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(180, now);
    filter.frequency.exponentialRampToValueAtTime(420, now + 0.45);
    filter.frequency.exponentialRampToValueAtTime(220, now + 0.72);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.045, now + 0.14);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.75);

    const osc = ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(84, now);
    osc.frequency.exponentialRampToValueAtTime(142, now + 0.48);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.78);
  } catch {
    // Ignore audio context blocks in restricted environments
  }
}

/**
 * Crisp micro stepper-roller pulse synced as printed lines feed out of the printer slot.
 */
export function playPrinterStepTick(enabled = true, stepRatio = 0.5): void {
  if (!enabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(620 + stepRatio * 240, now);
    filter.Q.setValueAtTime(2.6, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.028, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.032);

    const osc = ctx.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(140 + stepRatio * 40, now);
    osc.frequency.exponentialRampToValueAtTime(92, now + 0.03);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.035);
  } catch {
    // Ignore audio context blocks
  }
}

/**
 * Clean dual-tone hardware completion chime once the A4 sheet finishes ejecting.
 */
export function playPrinterComplete(enabled = true): void {
  if (!enabled) return;
  playTactileClick(true, 760);
  setTimeout(() => playTactileClick(true, 1020), 65);
}

/**
 * Multi-stage Arc Reactor switch synthesis:
 * 1) Crisp mechanical latch snap
 * 2) Resonant dual-coil harmonic frequency sweep (up for ignite/light, down for stealth/dark)
 * 3) Warm plasma core hum tail fading cleanly
 */
export function playArcReactorSwitch(toLight: boolean, enabled = true): void {
  if (!enabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // Master envelope bus so total loudness stays polished and non-clipping
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.75, now);
    masterGain.connect(ctx.destination);

    // Stage 1: Mechanical metallic latch click + micro noise snap
    const snapOsc = ctx.createOscillator();
    const snapGain = ctx.createGain();
    snapOsc.type = "triangle";
    snapOsc.frequency.setValueAtTime(toLight ? 920 : 760, now);
    snapOsc.frequency.exponentialRampToValueAtTime(160, now + 0.032);
    snapGain.gain.setValueAtTime(0.16, now);
    snapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.038);
    snapOsc.connect(snapGain);
    snapGain.connect(masterGain);
    snapOsc.start(now);
    snapOsc.stop(now + 0.042);

    // Stage 2: Filtered Arc Reactor resonant sweep
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.Q.setValueAtTime(4.2, now);
    if (toLight) {
      filter.frequency.setValueAtTime(280, now + 0.01);
      filter.frequency.exponentialRampToValueAtTime(3800, now + 0.42);
      filter.frequency.exponentialRampToValueAtTime(900, now + 0.62);
    } else {
      filter.frequency.setValueAtTime(3200, now + 0.01);
      filter.frequency.exponentialRampToValueAtTime(140, now + 0.56);
    }

    const coreGain = ctx.createGain();
    coreGain.gain.setValueAtTime(0.0001, now);
    coreGain.gain.linearRampToValueAtTime(0.11, now + 0.05);
    coreGain.gain.exponentialRampToValueAtTime(0.045, now + 0.28);
    coreGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);

    filter.connect(coreGain);
    coreGain.connect(masterGain);

    // Harmonic fifth + octave coil oscillators
    const subOsc = ctx.createOscillator();
    const fifthOsc = ctx.createOscillator();
    const shimmerOsc = ctx.createOscillator();

    subOsc.type = "sine";
    fifthOsc.type = "triangle";
    shimmerOsc.type = "sine";

    const shimmerGain = ctx.createGain();
    shimmerGain.gain.setValueAtTime(0.28, now);

    if (toLight) {
      // Energize / Core Ignition
      subOsc.frequency.setValueAtTime(98, now + 0.01);
      subOsc.frequency.exponentialRampToValueAtTime(260, now + 0.46);

      fifthOsc.frequency.setValueAtTime(147, now + 0.01);
      fifthOsc.frequency.exponentialRampToValueAtTime(390, now + 0.46);

      shimmerOsc.frequency.setValueAtTime(294, now + 0.015);
      shimmerOsc.frequency.exponentialRampToValueAtTime(880, now + 0.48);
    } else {
      // Stealth / Reactor Spin-Down
      subOsc.frequency.setValueAtTime(240, now + 0.01);
      subOsc.frequency.exponentialRampToValueAtTime(62, now + 0.52);

      fifthOsc.frequency.setValueAtTime(360, now + 0.01);
      fifthOsc.frequency.exponentialRampToValueAtTime(93, now + 0.52);

      shimmerOsc.frequency.setValueAtTime(720, now + 0.01);
      shimmerOsc.frequency.exponentialRampToValueAtTime(124, now + 0.48);
    }

    subOsc.connect(filter);
    fifthOsc.connect(filter);
    shimmerOsc.connect(shimmerGain);
    shimmerGain.connect(filter);

    subOsc.start(now + 0.008);
    fifthOsc.start(now + 0.008);
    shimmerOsc.start(now + 0.01);

    subOsc.stop(now + 0.66);
    fifthOsc.stop(now + 0.66);
    shimmerOsc.stop(now + 0.66);

    // Stage 3: Soft magnetic settle thump near end of stealth lock
    if (!toLight) {
      const lockOsc = ctx.createOscillator();
      const lockGain = ctx.createGain();
      lockOsc.type = "sine";
      lockOsc.frequency.setValueAtTime(88, now + 0.24);
      lockOsc.frequency.exponentialRampToValueAtTime(44, now + 0.36);
      lockGain.gain.setValueAtTime(0.0001, now + 0.24);
      lockGain.gain.linearRampToValueAtTime(0.08, now + 0.255);
      lockGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);
      lockOsc.connect(lockGain);
      lockGain.connect(masterGain);
      lockOsc.start(now + 0.24);
      lockOsc.stop(now + 0.4);
    }
  } catch {
    // Ignore audio context blocks in restricted environments
  }
}
