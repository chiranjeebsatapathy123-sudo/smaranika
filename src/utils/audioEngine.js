// Self-contained Web Audio celebration synthesizer + smooth fade transitions + custom audio support

class BirthdayAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.isPlaying = false;
    this.isMuted = false;
    this.sfxEnabled = true;
    this.volume = 0.45;
    this.loopTimer = null;
    this.pauseTimer = null;
    this.noteIndex = 0;
    this.customAudio = null;
    this.customAudioUrl = null;
    this._sfxTimestamps = new Map();
  }

  _canPlaySfx(cue, cooldownMs = 110) {
    if (!this.sfxEnabled || this.isMuted) return false;
    const now = Date.now();
    const last = this._sfxTimestamps.get(cue) || 0;
    if (now - last < cooldownMs) return false;
    this._sfxTimestamps.set(cue, now);
    return true;
  }

  ensureContext() {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();

      this.masterGain.gain.value = this.isMuted ? 0 : this.volume;
      this.musicGain.gain.value = 0.001;
      this.sfxGain.gain.value = 0.72;

      this.musicGain.connect(this.masterGain);
      this.sfxGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, val));
    const effective = this.isMuted ? 0 : this.volume;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(effective, this.ctx.currentTime, 0.08);
    }
    if (this.customAudio) {
      this.customAudio.volume = effective;
    }
  }

  setMuted(muted) {
    this.isMuted = Boolean(muted);
    const effective = this.isMuted ? 0 : this.volume;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(effective, this.ctx.currentTime, 0.12);
    }
    if (this.customAudio) {
      this.customAudio.volume = effective;
    }
  }

  setSfxEnabled(enabled) {
    this.sfxEnabled = Boolean(enabled);
  }

  _attachAudioElementHandlers(audioEl) {
    if (!audioEl) return;
    audioEl.addEventListener('error', () => {
      // Gracefully fall back to built-in Web Audio melody if track is missing/unplayable
      if (this.customAudio === audioEl) {
        this.customAudio = null;
        if (this.isPlaying) {
          this._startSynthLoop();
        }
      }
    });
  }

  setDefaultTrackUrl(url) {
    if (!url || this.customAudioUrl) return;
    if (this.customAudio && this.customAudio.src.endsWith(url)) return;
    if (this.customAudio) {
      this.customAudio.pause();
      this.customAudio.src = '';
    }
    this.customAudio = new Audio(url);
    this.customAudio.loop = true;
    this.customAudio.preload = 'metadata';
    this.customAudio.volume = this.isMuted ? 0 : this.volume;
    this._attachAudioElementHandlers(this.customAudio);
  }

  setCustomAudioFile(file) {
    if (!file) return;
    if (this.customAudioUrl) {
      URL.revokeObjectURL(this.customAudioUrl);
    }
    this.customAudioUrl = URL.createObjectURL(file);
    const wasPlaying = this.isPlaying;
    this.pauseMusic(true);
    this.customAudio = new Audio(this.customAudioUrl);
    this.customAudio.loop = true;
    this.customAudio.volume = this.isMuted ? 0 : this.volume;
    this._attachAudioElementHandlers(this.customAudio);
    if (wasPlaying) {
      this.startMusic();
    }
  }

  clearCustomAudio() {
    if (this.customAudio) {
      this.customAudio.pause();
      this.customAudio = null;
    }
    if (this.customAudioUrl) {
      URL.revokeObjectURL(this.customAudioUrl);
      this.customAudioUrl = null;
    }
  }

  playTone(freq, duration = 1.2, type = 'sine', targetGain = null, gainPeak = 0.14, delay = 0) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.exponentialRampToValueAtTime(gainPeak, now + 0.045);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(env);
    env.connect(targetGain || this.musicGain);

    osc.start(now);
    osc.stop(now + duration + 0.06);
  }

  // Cheerful piano/celesta & warm harp birthday arrangement with smooth fade-in
  startMusic() {
    if (this.pauseTimer) {
      clearTimeout(this.pauseTimer);
      this.pauseTimer = null;
    }
    if (this.isPlaying) return;
    this.isPlaying = true;

    if (this.customAudio) {
      this.customAudio.volume = this.isMuted ? 0 : this.volume;
      this.customAudio.play().catch((err) => {
        if (err?.name !== 'NotAllowedError') {
          this.customAudio = null;
          if (this.isPlaying) this._startSynthLoop();
        }
      });
      return;
    }

    this._startSynthLoop();
  }

  _startSynthLoop() {
    if (this.loopTimer) {
      clearTimeout(this.loopTimer);
      this.loopTimer = null;
    }
    const ctx = this.ensureContext();
    if (ctx && this.musicGain) {
      this.musicGain.gain.cancelScheduledValues(ctx.currentTime);
      this.musicGain.gain.setTargetAtTime(0.58, ctx.currentTime, 0.45);
    }

    // Gentle birthday melody motif in F major with warm harp arpeggio chords
    const melody = [
      [261.63, 0.46, 130.81, 196.0],
      [261.63, 0.32, null, null],
      [293.66, 0.78, 146.83, 220.0],
      [261.63, 0.78, null, null],
      [349.23, 0.78, 174.61, 261.63],
      [329.63, 1.45, 130.81, 196.0],

      [261.63, 0.46, 130.81, 196.0],
      [261.63, 0.32, null, null],
      [293.66, 0.78, 146.83, 220.0],
      [261.63, 0.78, null, null],
      [392.0, 0.78, 196.0, 293.66],
      [349.23, 1.45, 174.61, 261.63],

      [261.63, 0.46, 174.61, 261.63],
      [261.63, 0.32, null, null],
      [523.25, 0.78, 261.63, 329.63],
      [440.0, 0.78, 220.0, 261.63],
      [349.23, 0.78, 174.61, 220.0],
      [329.63, 0.78, 164.81, 246.94],
      [293.66, 1.32, 146.83, 220.0],

      [466.16, 0.46, 116.54, 174.61],
      [466.16, 0.32, null, null],
      [440.0, 0.78, 220.0, 261.63],
      [349.23, 0.78, 174.61, 261.63],
      [392.0, 0.78, 196.0, 293.66],
      [349.23, 1.65, 174.61, 261.63],
    ];

    const step = () => {
      if (!this.isPlaying) return;
      const [freq, dur, bass, fifth] = melody[this.noteIndex % melody.length];
      this.playTone(freq, dur * 1.75, 'sine', this.musicGain, 0.15);
      this.playTone(freq * 2, dur * 0.95, 'triangle', this.musicGain, 0.032, 0.02);
      if (bass) {
        this.playTone(bass, dur * 2.2, 'sine', this.musicGain, 0.085);
      }
      if (fifth) {
        this.playTone(fifth, dur * 1.8, 'sine', this.musicGain, 0.055, 0.08);
      }
      this.noteIndex = (this.noteIndex + 1) % melody.length;
      this.loopTimer = window.setTimeout(step, dur * 1000);
    };

    step();
  }

  pauseMusic(immediate = false) {
    this.isPlaying = false;
    if (this.loopTimer) {
      clearTimeout(this.loopTimer);
      this.loopTimer = null;
    }
    if (this.customAudio) {
      this.customAudio.pause();
    }
    if (!immediate && this.ctx && this.musicGain) {
      this.musicGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.18);
    }
  }

  playPortalUnlock() {
    if (!this._canPlaySfx('portal', 300)) return;
    [349.23, 440.0, 523.25, 698.46, 880.0].forEach((n, idx) => {
      this.playTone(n, 1.4, 'sine', this.sfxGain, 0.13, idx * 0.09);
    });
  }

  playWishSparkle() {
    if (!this._canPlaySfx('wish', 120)) return;
    [523.25, 659.25, 783.99, 1046.5].forEach((n, idx) => {
      this.playTone(n, 0.65, 'triangle', this.sfxGain, 0.09, idx * 0.055);
    });
  }

  playSecretReveal() {
    if (!this._canPlaySfx('secret', 180)) return;
    [440.0, 554.37, 659.25, 880.0, 1108.73].forEach((n, idx) => {
      this.playTone(n, 0.85, 'sine', this.sfxGain, 0.1, idx * 0.065);
    });
  }

  playAmbientShimmer() {
    if (!this._canPlaySfx('ambient', 450)) return;
    [220.0, 277.18, 329.63, 440.0].forEach((n, idx) => {
      this.playTone(n, 2.4, 'sine', this.sfxGain, 0.05, idx * 0.14);
    });
  }

  playCelebrationFanfare() {
    if (!this._canPlaySfx('fanfare', 450)) return;
    [349.23, 440.0, 523.25, 698.46, 783.99, 1046.5].forEach((n, idx) => {
      this.playTone(n, 1.0, 'triangle', this.sfxGain, 0.09, idx * 0.07);
    });
  }

  playGiftUnwrap() {
    if (!this._canPlaySfx('gift', 180)) return;
    [392.0, 523.25, 659.25, 783.99].forEach((n, idx) => {
      this.playTone(n, 0.75, 'triangle', this.sfxGain, 0.1, idx * 0.06);
    });
  }

  playSoftClick() {
    if (!this._canPlaySfx('click', 85)) return;
    this.playTone(620, 0.14, 'sine', this.sfxGain, 0.07);
  }

  playEnvelopeOpen() {
    if (!this._canPlaySfx('envelope', 220)) return;
    [392.0, 493.88, 587.33, 783.99].forEach((n, idx) => {
      this.playTone(n, 0.85, 'sine', this.sfxGain, 0.1, idx * 0.08);
    });
  }

  playCandleBlow() {
    if (!this._canPlaySfx('candle', 300)) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const bufferSize = ctx.sampleRate * 0.45;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.18));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 650;
    filter.Q.value = 1.2;

    const gain = ctx.createGain();
    gain.gain.value = 0.28;

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    noise.start();

    [523.25, 659.25, 783.99, 1046.5].forEach((n, idx) => {
      this.playTone(n, 1.1, 'sine', this.sfxGain, 0.12, 0.25 + idx * 0.08);
    });
  }

  playHugWarmth() {
    if (!this._canPlaySfx('warmth', 220)) return;
    [293.66, 369.99, 440.0, 587.33].forEach((n, idx) => {
      this.playTone(n, 0.9, 'sine', this.sfxGain, 0.1, idx * 0.06);
    });
  }
}

export const audioEngine = new BirthdayAudioEngine();
