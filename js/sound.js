/* Небольшой синтезатор для звуков игры — без внешних файлов. */
(function (global) {
  'use strict';

  const Sound = {
    enabled: true,
    ctx: null,

    init() {
      if (!this.ctx) {
        try {
          const Ctx = global.AudioContext || global.webkitAudioContext;
          if (Ctx) this.ctx = new Ctx();
        } catch (err) {
          this.ctx = null;
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(function () {});
      }
      return this.ctx;
    },

    tone(opts) {
      if (!this.enabled) return;
      const ctx = this.init();
      if (!ctx) return;
      const t0 = ctx.currentTime + (opts.delay || 0);
      const dur = opts.dur || 0.12;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = opts.type || 'sine';
      osc.frequency.setValueAtTime(opts.freq, t0);
      if (opts.to) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, opts.to), t0 + dur);
      }
      const vol = opts.vol == null ? 0.04 : opts.vol;
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.03);
    },

    noise(opts) {
      if (!this.enabled) return;
      const ctx = this.init();
      if (!ctx) return;
      const t0 = ctx.currentTime + (opts.delay || 0);
      const dur = opts.dur || 0.14;
      const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
      const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        last = last * 0.72 + white * 0.28;
        data[i] = last;
      }
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(opts.freq || 900, t0);
      filter.frequency.exponentialRampToValueAtTime(Math.max(80, opts.to || 380), t0 + dur);
      filter.Q.value = opts.q || 0.8;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(opts.vol || 0.02, t0 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start(t0);
      src.stop(t0 + dur + 0.02);
    },

    tap() {
      this.tone({ freq: 690, to: 540, dur: 0.06, vol: 0.018, type: 'sine' });
    },

    place() {
      this.tone({ freq: 330, to: 200, dur: 0.14, vol: 0.035, type: 'triangle' });
      this.noise({ dur: 0.09, vol: 0.012, freq: 1400, to: 500 });
    },

    slide() {
      this.noise({ dur: 0.26, vol: 0.025, freq: 1600, to: 320, q: 1.1 });
      this.tone({ freq: 240, to: 300, dur: 0.18, vol: 0.008, type: 'sine' });
    },

    blocked() {
      this.tone({ freq: 130, to: 96, dur: 0.13, vol: 0.028, type: 'square' });
    },

    collect(fish) {
      const base = 520 + Math.min(3, fish) * 120;
      this.tone({ freq: base, to: base * 1.02, dur: 0.2, vol: 0.035, type: 'triangle' });
      this.tone({ freq: base * 1.5, dur: 0.14, vol: 0.016, delay: 0.05, type: 'sine' });
      this.noise({ dur: 0.13, vol: 0.014, freq: 700, to: 180, q: 0.9 });
    },

    elimination() {
      this.tone({ freq: 300, to: 150, dur: 0.28, vol: 0.03, type: 'triangle' });
      this.tone({ freq: 150, dur: 0.3, vol: 0.02, delay: 0.08, type: 'sine' });
    },

    win() {
      const self = this;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach(function (f, i) {
        self.tone({ freq: f, dur: 0.32, vol: 0.032, delay: i * 0.11, type: 'triangle' });
        self.tone({ freq: f * 2, dur: 0.2, vol: 0.009, delay: i * 0.11, type: 'sine' });
      });
    },

    lose() {
      const self = this;
      const notes = [392, 349.23, 293.66];
      notes.forEach(function (f, i) {
        self.tone({ freq: f, dur: 0.35, vol: 0.03, delay: i * 0.14, type: 'sine' });
      });
    },

    draw() {
      this.tone({ freq: 392, dur: 0.4, vol: 0.026, type: 'sine' });
      this.tone({ freq: 493.88, dur: 0.4, vol: 0.02, delay: 0.12, type: 'sine' });
    }
  };

  global.Sound = Sound;
})(typeof window !== 'undefined' ? window : globalThis);
