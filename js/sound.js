/* Звуковая сцена «Эй! Это моя рыба!»
 * Синтез без внешних файлов: ветер, шаги по снегу, треск льда,
 * стеклянные мотивы улова, фанфары и лёгкая полярная атмосфера.
 */
(function (global) {
  'use strict';

  const Sound = {
    enabled: true,
    volume: 0.85,
    ctx: null,
    ambient: null,
    ambientStarted: false,
    ambientTimer: null,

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

    wake() {
      if (!this.enabled) return;
      const ctx = this.init();
      if (ctx && !this.ambientStarted) this.startAmbient();
    },

    setEnabled(value) {
      this.enabled = !!value;
      if (!this.enabled) {
        this.stopAmbient();
      } else {
        this.wake();
        this.tap();
      }
    },

    panner(pan) {
      const ctx = this.ctx;
      if (!ctx || !ctx.createStereoPanner) return null;
      const p = ctx.createStereoPanner();
      p.pan.value = Math.max(-1, Math.min(1, pan || 0));
      return p;
    },

    connect(source, gain, pan) {
      const ctx = this.ctx;
      const p = this.panner(pan);
      if (p) {
        source.connect(gain);
        gain.connect(p);
        p.connect(ctx.destination);
      } else {
        source.connect(gain);
        gain.connect(ctx.destination);
      }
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
      const vol = (opts.vol == null ? 0.04 : opts.vol) * this.volume;
      const attack = opts.attack || 0.012;
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(vol, t0 + attack);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      this.connect(osc, gain, opts.pan);
      osc.start(t0);
      osc.stop(t0 + dur + 0.04);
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
      filter.type = opts.type || 'bandpass';
      filter.frequency.setValueAtTime(opts.freq || 900, t0);
      filter.frequency.exponentialRampToValueAtTime(Math.max(80, opts.to || 380), t0 + dur);
      filter.Q.value = opts.q || 0.8;
      const gain = ctx.createGain();
      const vol = (opts.vol == null ? 0.02 : opts.vol) * this.volume;
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      this.connect(src, gain, opts.pan);
      src.start(t0);
      src.stop(t0 + dur + 0.02);
    },

    /* ---------- атмосфера ---------- */

    startAmbient() {
      if (!this.enabled) return;
      const ctx = this.init();
      if (!ctx || this.ambientStarted) return;      const len = Math.floor(ctx.sampleRate * 4);
      const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        last = last * 0.985 + white * 0.015;
        data[i] = last;
      }
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 460;
      filter.Q.value = 0.55;
      const gain = ctx.createGain();
      gain.gain.value = 0.0001;
      gain.gain.exponentialRampToValueAtTime(0.012 * this.volume, ctx.currentTime + 2.4);
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.075;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 0.005;
      lfo.connect(lfoGain);
      lfoGain.connect(gain.gain);
      this.connect(src, gain, 0);
      src.start();
      lfo.start();
      this.ambient = { src, gain, lfo, filter };
      this.ambientStarted = true;
      this.scheduleAmbient();
    },

    stopAmbient() {
      if (this.ambientTimer) {
        clearTimeout(this.ambientTimer);
        this.ambientTimer = null;
      }
      if (this.ambient) {
        try {
          this.ambient.src.stop();
          this.ambient.lfo.stop();
          this.ambient.src.disconnect();
          this.ambient.gain.disconnect();
          this.ambient.lfo.disconnect();
        } catch (err) { /* уже остановлено */ }
        this.ambient = null;
      }
      this.ambientStarted = false;
    },

    scheduleAmbient() {
      if (!this.enabled || !this.ambientStarted) return;
      if (this.ambientTimer) clearTimeout(this.ambientTimer);
      const wait = 8000 + Math.random() * 12000;
      this.ambientTimer = setTimeout(function () {
        if (!Sound.enabled) return;
        Sound.iceCrack(0.25 + Math.random() * 0.35);
        if (Math.random() < 0.35) Sound.drone();
        Sound.scheduleAmbient();
      }, wait);
    },

    iceCrack(strength) {
      if (!this.enabled) return;
      const s = strength || 0.5;
      this.noise({ dur: 0.24 + s * 0.12, vol: 0.007 + s * 0.013, freq: 2300, to: 420, q: 1.2 });
      this.tone({ freq: 90 + s * 34, to: 62, dur: 0.28, vol: 0.012, type: 'sine' });
      this.tone({ freq: 480 + s * 160, to: 340, dur: 0.09, vol: 0.006, type: 'triangle', delay: 0.04 });
    },

    drone() {
      if (!this.enabled) return;
      this.tone({ freq: 74, to: 58, dur: 3.2, vol: 0.012, type: 'sine', attack: 0.8 });
      this.tone({ freq: 111, to: 92, dur: 2.6, vol: 0.004, type: 'triangle', attack: 0.6, delay: 0.2 });
    },

    /* ---------- интерфейс ---------- */

    tap() {
      this.tone({ freq: 720, to: 610, dur: 0.05, vol: 0.012, type: 'sine' });
      this.noise({ dur: 0.035, vol: 0.004, freq: 2600, to: 1200 });
    },

    select(pan) {
      this.tone({ freq: 880, dur: 0.08, vol: 0.016, type: 'sine', pan });
      this.tone({ freq: 1174.7, dur: 0.07, vol: 0.009, type: 'triangle', delay: 0.035, pan });
    },

    deny() {
      this.tone({ freq: 138, to: 96, dur: 0.12, vol: 0.02, type: 'square' });
      this.noise({ dur: 0.05, vol: 0.006, freq: 420, to: 220 });
    },

    swoosh(open) {
      const from = open ? 260 : 900;
      const to = open ? 1300 : 220;
      this.noise({ dur: 0.34, vol: 0.012, freq: from, to: to, q: 0.7 });
      this.tone({ freq: open ? 180 : 300, to: open ? 260 : 170, dur: 0.25, vol: 0.008, type: 'sine' });
    },

    place(pan) {
      this.noise({ dur: 0.12, vol: 0.026, freq: 950, to: 260, pan });
      this.tone({ freq: 170, to: 108, dur: 0.16, vol: 0.022, type: 'sine', pan });
      this.tone({ freq: 540, to: 720, dur: 0.12, vol: 0.011, type: 'triangle', delay: 0.02, pan });
    },

    move(steps, pan) {
      steps = Math.max(1, steps || 1);
      this.noise({ dur: 0.2, vol: 0.018, freq: 1900, to: 520, q: 1.1, pan });
      this.tone({ freq: 230, to: 320, dur: 0.18, vol: 0.006, type: 'sine', pan });
      for (let i = 0; i < Math.min(6, steps); i++) {
        this.noise({
          dur: 0.055,
          vol: 0.007,
          freq: 980 + Math.random() * 240,
          to: 380,
          delay: 0.06 + i * 0.075,
          pan: (pan || 0) + (i % 2 ? 0.06 : -0.06)
        });
      }
    },

    collect(fish, pan, noteIndex) {
      const scale = [392, 440, 523.25, 587.33, 659.25];
      const base = scale[(noteIndex == null ? 0 : noteIndex) % scale.length];
      const p = pan || 0;
      this.noise({ dur: 0.16, vol: 0.015, freq: 800, to: 170, q: 0.8, pan: p });
      if (fish >= 3) {
        [0, 0.07, 0.15].forEach(function (d, i) {
          const f = base * [1, 1.5, 2][i];
          Sound.tone({ freq: f, dur: 0.36, vol: 0.028, type: 'triangle', delay: d, pan: p });
          Sound.tone({ freq: f * 1.002, dur: 0.24, vol: 0.01, type: 'sine', delay: d, pan: p });
        });
        Sound.tone({ freq: base * 3, dur: 0.24, vol: 0.006, type: 'sine', delay: 0.2, pan: p });
        Sound.noise({ dur: 0.28, vol: 0.006, freq: 3600, to: 1800, delay: 0.1, pan: p });
      } else if (fish === 2) {
        this.tone({ freq: base, dur: 0.28, vol: 0.026, type: 'sine', pan: p });
        this.tone({ freq: base * 1.5, dur: 0.3, vol: 0.016, type: 'triangle', delay: 0.06, pan: p });
        this.tone({ freq: base * 1.5, dur: 0.08, vol: 0.008, type: 'sine', delay: 0.22, pan: p });
      } else {
        this.tone({ freq: base, dur: 0.22, vol: 0.028, type: 'triangle', pan: p });
        this.tone({ freq: base * 2, dur: 0.1, vol: 0.007, type: 'sine', delay: 0.045, pan: p });
      }
    },

    elimination(pan) {
      this.iceCrack(0.8);
      this.tone({ freq: 196, to: 130, dur: 0.34, vol: 0.018, type: 'sine', pan });
      this.tone({ freq: 620, to: 330, dur: 0.22, vol: 0.007, type: 'triangle', delay: 0.2, pan });
    },

    win() {
      const notes = [392, 523.25, 659.25, 783.99, 1046.5];
      notes.forEach(function (f, i) {
        Sound.tone({ freq: f, dur: 0.42, vol: 0.026, type: 'triangle', delay: i * 0.1 });
        Sound.tone({ freq: f * 2, dur: 0.22, vol: 0.007, type: 'sine', delay: i * 0.1 });
      });
      Sound.noise({ dur: 0.8, vol: 0.005, freq: 4200, to: 2400, delay: 0.2 });
      Sound.tone({ freq: 130.8, dur: 1.1, vol: 0.012, type: 'sine', attack: 0.25 });
    },

    lose() {
      const notes = [349.23, 293.66, 246.94, 196];
      notes.forEach(function (f, i) {
        Sound.tone({ freq: f, dur: 0.43, vol: 0.025, type: 'sine', delay: i * 0.16 });
      });
      Sound.noise({ dur: 1.5, vol: 0.008, freq: 420, to: 160, delay: 0.1 });
    },

    draw() {
      this.tone({ freq: 392, dur: 0.45, vol: 0.022, type: 'sine' });
      this.tone({ freq: 523.25, dur: 0.4, vol: 0.018, type: 'triangle', delay: 0.16 });
      this.tone({ freq: 659.25, dur: 0.3, vol: 0.007, type: 'sine', delay: 0.32 });
    }
  };

  global.Sound = Sound;
})(typeof window !== 'undefined' ? window : globalThis);
