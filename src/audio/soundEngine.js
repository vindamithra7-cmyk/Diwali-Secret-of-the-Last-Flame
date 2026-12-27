// Web Audio API synthesizer with Indian festival-inspired chimes (Raag Yaman-ish pentatonic notes)
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.soundEnabled = true;
    this.musicEnabled = true;
    this.musicTimer = null;
    this.musicStep = 0;
    this.unlocked = false;
  }

  ensureContext() {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    this.unlocked = true;
    return this.ctx;
  }

  setSettings({ soundEnabled, musicEnabled }) {
    if (typeof soundEnabled === 'boolean') this.soundEnabled = soundEnabled;
    if (typeof musicEnabled === 'boolean') {
      this.musicEnabled = musicEnabled;
      if (!musicEnabled) {
        this.stopMusic();
      } else if (this.unlocked) {
        this.startMusic();
      }
    }
  }

  playTone(freq, duration = 0.25, type = 'sine', volume = 0.12, delay = 0, slideTo = null) {
    if (!this.soundEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + Math.min(0.03, duration * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.04);
  }

  playNoise(duration = 0.25, volume = 0.06, delay = 0, highpass = 600) {
    if (!this.soundEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const sampleCount = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount);
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = highpass;
    filter.Q.value = 1.2;

    const gain = ctx.createGain();
    const now = ctx.currentTime + delay;
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start(now);
  }

  playClick() {
    this.playTone(620, 0.07, 'triangle', 0.08, 0, 740);
  }

  playStep() {
    this.playNoise(0.045, 0.025, 0, 400);
  }

  playHop() {
    this.playTone(280, 0.14, 'sine', 0.07, 0, 520);
  }

  playDiyaLight() {
    this.playNoise(0.28, 0.06, 0, 900);
    this.playTone(392, 0.35, 'sine', 0.1, 0.02);
    this.playTone(523.25, 0.45, 'triangle', 0.09, 0.09);
    this.playTone(783.99, 0.65, 'sine', 0.08, 0.18);
  }

  playCollect() {
    this.playTone(587.33, 0.16, 'triangle', 0.1, 0);
    this.playTone(880, 0.24, 'sine', 0.11, 0.07);
    this.playTone(1174.66, 0.36, 'sine', 0.08, 0.14);
  }

  playSymbolFound() {
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((n, i) => {
      this.playTone(n, 0.42, i % 2 === 0 ? 'triangle' : 'sine', 0.11, i * 0.08);
    });
  }

  playDoorUnlock() {
    this.playTone(165, 0.35, 'sawtooth', 0.05, 0, 110);
    this.playTone(329.63, 0.35, 'triangle', 0.09, 0.14);
    this.playTone(493.88, 0.45, 'triangle', 0.1, 0.25);
    this.playTone(659.25, 0.6, 'sine', 0.11, 0.36);
  }

  playPuzzleSuccess() {
    const chord = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    chord.forEach((n, i) => {
      this.playTone(n, 0.55, 'triangle', 0.1, i * 0.075);
    });
  }

  playPuzzleFail() {
    this.playTone(310, 0.22, 'sawtooth', 0.06, 0, 260);
    this.playTone(233, 0.32, 'triangle', 0.07, 0.12, 180);
  }

  playLanternRelease() {
    this.playTone(493.88, 0.45, 'sine', 0.09, 0, 659.25);
    this.playTone(739.99, 0.6, 'sine', 0.08, 0.12, 987.77);
    this.playNoise(0.32, 0.035, 0.05, 1200);
  }

  playFirework() {
    this.playTone(240, 0.26, 'sine', 0.05, 0, 920);
    this.playNoise(0.42, 0.09, 0.26, 1500);
    this.playTone(1320, 0.18, 'sine', 0.04, 0.29, 880);
  }

  playVictory() {
    const melody = [523.25, 587.33, 659.25, 783.99, 987.77, 1046.5, 1318.5, 1567.98];
    melody.forEach((n, i) => {
      this.playTone(n, 0.68, i % 2 === 0 ? 'triangle' : 'sine', 0.11, i * 0.09);
    });
    // Temple bell harmonic
    this.playTone(523.25, 1.8, 'sine', 0.1, 0.72);
    this.playTone(1046.5, 1.5, 'sine', 0.06, 0.72);
    this.playTone(1567.98, 1.2, 'sine', 0.04, 0.72);
  }

  startMusic() {
    if (!this.musicEnabled || this.musicTimer) return;
    const scale = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];
    const pattern = [0, 2, 4, 3, 5, 4, 2, 1, 0, 3, 4, 6, 5, 3, 2, 0];

    this.musicTimer = window.setInterval(() => {
      if (!this.musicEnabled || !this.soundEnabled || !this.ctx || this.ctx.state !== 'running') return;
      const idx = pattern[this.musicStep % pattern.length];
      const freq = scale[idx];
      // Soft ambient pluck
      this.playTone(freq, 0.85, 'sine', 0.022, 0);
      // Gentle tanpura bass drone every 4 beats
      if (this.musicStep % 4 === 0) {
        this.playTone(130.81, 2.2, 'triangle', 0.018, 0);
      }
      if (this.musicStep % 8 === 0) {
        this.playTone(196.0, 2.0, 'sine', 0.014, 0.15);
      }
      this.musicStep += 1;
    }, 620);
  }

  stopMusic() {
    if (this.musicTimer) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

export const soundEngine = new SoundEngine();
