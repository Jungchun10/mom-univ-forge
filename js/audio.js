/**
 * Web Audio API 절차적 효과음 신디사이저
 * 외부 오디오 파일 없이 file:// 및 브라우저에서 즉시 재생됩니다.
 */
window.UnivForge = window.UnivForge || {};

(function () {
  const MUTE_KEY = 'univforge_muted_v1';

  class SoundManager {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this._ambienceRunning = false;
      this._ambienceGain = null;
      this._crackleTimer = null;
      try {
        this.muted = localStorage.getItem(MUTE_KEY) === '1';
      } catch (e) {
        this.muted = false;
      }
    }

    _ensureCtx() {
      if (this.muted) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        try {
          this.ctx = new AudioCtx();
        } catch (e) {
          return null;
        }
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    unlock() {
      const ctx = this._ensureCtx();
      if (ctx && !this._ambienceRunning && !this.muted) {
        this._startAmbience();
      }
    }

    setMuted(flag) {
      this.muted = !!flag;
      try {
        localStorage.setItem(MUTE_KEY, this.muted ? '1' : '0');
      } catch (e) {}
      if (this._ambienceGain && this.ctx) {
        this._ambienceGain.gain.setTargetAtTime(this.muted ? 0.0001 : 0.032, this.ctx.currentTime, 0.15);
      }
      if (!this.muted && this.ctx && !this._ambienceRunning) {
        this._startAmbience();
      }
      return this.muted;
    }

    _startAmbience() {
      const ctx = this.ctx;
      if (!ctx || this._ambienceRunning) return;
      try {
        const bufSize = ctx.sampleRate * 2;
        const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
        const data = buf.getChannelData(0);
        let last = 0;
        for (let i = 0; i < bufSize; i++) {
          const white = Math.random() * 2 - 1;
          last = (last + 0.035 * white) / 1.035;
          data[i] = last * 2.2;
        }
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 210;

        const gain = ctx.createGain();
        gain.gain.value = this.muted ? 0.0001 : 0.032;

        src.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        src.start();

        this._ambienceGain = gain;
        this._ambienceRunning = true;

        // 간헐적인 장작 타닥 소리
        this._crackleTimer = setInterval(() => {
          if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
          if (Math.random() < 0.35) {
            this._noise(0.025 + Math.random() * 0.025, {
              filterType: 'bandpass',
              freq: 2200 + Math.random() * 1800,
              q: 2.5,
              volume: 0.022
            });
          }
        }, 1200);
      } catch (e) {}
    }

    toggleMute() {
      return this.setMuted(!this.muted);
    }

    _tone(freq, duration, opts = {}) {
      const ctx = this._ensureCtx();
      if (!ctx) return;
      const now = ctx.currentTime + (opts.delay || 0);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = opts.type || 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      if (opts.endFreq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, opts.endFreq), now + duration);
      }
      const vol = opts.volume !== undefined ? opts.volume : 0.14;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    _noise(duration, opts = {}) {
      const ctx = this._ensureCtx();
      if (!ctx) return;
      const now = ctx.currentTime + (opts.delay || 0);
      const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * duration));
      const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < sampleCount; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount);
      }
      const src = ctx.createBufferSource();
      src.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = opts.filterType || 'bandpass';
      filter.frequency.setValueAtTime(opts.freq || 1200, now);
      filter.Q.setValueAtTime(opts.q || 1.2, now);

      const gain = ctx.createGain();
      const vol = opts.volume !== undefined ? opts.volume : 0.12;
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start(now);
    }

    playSwingWhoosh() {
      // 무거운 망치를 휘두르는 공기 파열음
      this._noise(0.16, { filterType: 'bandpass', freq: 520, q: 1.1, volume: 0.11 });
      this._tone(160, 0.12, { type: 'sine', endFreq: 72, volume: 0.06 });
    }

    _sharpTone(freq, duration, opts = {}) {
      const ctx = this._ensureCtx();
      if (!ctx) return;
      const now = ctx.currentTime + (opts.delay || 0);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = opts.type || 'sine';
      osc.frequency.setValueAtTime(freq, now);
      if (opts.endFreq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, opts.endFreq), now + duration);
      }
      const vol = opts.volume !== undefined ? opts.volume : 0.16;
      // 0.8ms 초고속 어택으로 금속 "깡!" / 유리 "쨍!"의 선명한 타격감을 구현
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.0008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    playHammer() {
      // 경쾌하고 시원한 진짜 대장장이 "깡!!—이이잉" 금속 공명음 (타격마다 미세한 음높이 변화)
      const v = 0.975 + Math.random() * 0.05;
      // 1) 0.8ms 강철 충돌 스냅 크랙
      this._noise(0.028, { filterType: 'highpass', freq: 4200, q: 1.2, volume: 0.28 });
      this._sharpTone(2950 * v, 0.032, { type: 'triangle', endFreq: 960 * v, volume: 0.20 });
      // 2) 단단하고 깔끔한 저음 펀치 (둔탁하지 않게 타이트하게)
      this._sharpTone(195 * v, 0.11, { type: 'sine', endFreq: 72 * v, volume: 0.24 });
      // 3) 시원하게 뻗어나가는 모루 강철 배음 & 미세한 비트(shimmer) 공명
      this._sharpTone(1560 * v, 0.60, { type: 'triangle', endFreq: 1545 * v, volume: 0.16 });
      this._sharpTone(1569 * v, 0.52, { type: 'sine', endFreq: 1554 * v, volume: 0.07 });
      this._sharpTone(2340 * v, 0.50, { type: 'sine', endFreq: 2320 * v, volume: 0.14 });
      this._sharpTone(2352 * v, 0.42, { type: 'sine', endFreq: 2332 * v, volume: 0.055 });
      this._sharpTone(3320 * v, 0.38, { type: 'sine', endFreq: 3290 * v, volume: 0.11, delay: 0.002 });
      this._sharpTone(4680 * v, 0.26, { type: 'sine', endFreq: 4630 * v, volume: 0.075, delay: 0.002 });
      this._sharpTone(6240 * v, 0.16, { type: 'sine', endFreq: 6160 * v, volume: 0.048, delay: 0.003 });
    }

    playInsuranceArm() {
      // 1회용 보호막 장전 시 맑은 수정 상승 2음 차임
      this._sharpTone(660, 0.22, { type: 'sine', endFreq: 880, volume: 0.11 });
      this._sharpTone(990, 0.30, { type: 'triangle', endFreq: 1320, volume: 0.08, delay: 0.06 });
    }

    playInsuranceBlock() {
      this._tone(587.33, 0.22, { type: 'sine', endFreq: 880, volume: 0.13, delay: 0.04 });
      this._tone(880, 0.32, { type: 'triangle', endFreq: 1174.66, volume: 0.09, delay: 0.10 });
      this._noise(0.18, { filterType: 'highpass', freq: 2800, volume: 0.06, delay: 0.08 });
    }

    playSuccess() {
      this._tone(523.25, 0.14, { type: 'triangle', volume: 0.13, delay: 0.055 });
      this._tone(659.25, 0.18, { type: 'triangle', volume: 0.13, delay: 0.125 });
      this._tone(783.99, 0.24, { type: 'sine', volume: 0.12, delay: 0.195 });
    }

    playGreatSuccess() {
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      notes.forEach((n, idx) => {
        this._tone(n, 0.34, { type: idx % 2 === 0 ? 'triangle' : 'sine', volume: 0.13, delay: 0.055 + idx * 0.065 });
      });
      this._noise(0.25, { filterType: 'highpass', freq: 3500, volume: 0.06, delay: 0.23 });
    }

    playKeep() {
      this._tone(330, 0.12, { type: 'sine', endFreq: 310, volume: 0.09, delay: 0.055 });
      this._tone(330, 0.12, { type: 'sine', endFreq: 300, volume: 0.07, delay: 0.165 });
    }

    playFail() {
      this._noise(0.08, { filterType: 'bandpass', freq: 3800, q: 2.2, volume: 0.11, delay: 0.05 });
      this._tone(280, 0.18, { type: 'sawtooth', endFreq: 170, volume: 0.11, delay: 0.055 });
      this._tone(195, 0.28, { type: 'sawtooth', endFreq: 105, volume: 0.11, delay: 0.165 });
    }

    playBreak() {
      // "깡! → 쩍! 쨍그랑! 와장창— 차르르르" 유리/크리스탈 파쇄 사운드
      const base = 0.045;
      // Layer 1: 유리 균열 & 파열음 ("쩍! 와장창!")
      this._sharpTone(3900, 0.032, { type: 'triangle', endFreq: 1250, volume: 0.22, delay: base });
      this._noise(0.18, { filterType: 'highpass', freq: 3600, q: 1.0, volume: 0.26, delay: base + 0.008 });
      this._noise(0.28, { filterType: 'bandpass', freq: 5800, q: 1.6, volume: 0.22, delay: base + 0.015 });
      // Layer 2: 14개의 날카로운 유리 파편 공명 ("쨍그랑—!")
      for (let i = 0; i < 14; i++) {
        const freq = 2650 + Math.random() * 5450;
        const dur = 0.07 + Math.random() * 0.17;
        const delay = base + Math.random() * 0.145;
        this._sharpTone(freq, dur, {
          type: i % 3 === 0 ? 'triangle' : 'sine',
          endFreq: freq * (0.94 + Math.random() * 0.04),
          volume: 0.06 + Math.random() * 0.065,
          delay
        });
      }
      // Layer 3: 바닥에 흩어지는 12개의 유리 조각 잔향 ("차르르르 팅·쨍·팅...")
      for (let i = 0; i < 12; i++) {
        const freq = 3200 + Math.random() * 4400;
        const dur = 0.04 + Math.random() * 0.07;
        const delay = 0.21 + i * 0.046 + Math.random() * 0.025;
        this._sharpTone(freq, dur, {
          type: 'sine',
          endFreq: freq * 0.96,
          volume: 0.048 * Math.pow(0.89, i),
          delay
        });
      }
      // Layer 4: 상실감을 주는 깔끔한 저음 서브 드롭
      this._sharpTone(115, 0.36, { type: 'sine', endFreq: 36, volume: 0.18, delay: base });
    }

    playEvolution() {
      const chord = [261.63, 392.0, 493.88, 587.33, 783.99, 987.77, 1174.66];
      chord.forEach((n, i) => {
        this._tone(n, 0.56, { type: i < 2 ? 'sawtooth' : 'triangle', volume: i < 2 ? 0.055 : 0.11, delay: 0.04 + i * 0.055 });
      });
      this._noise(0.35, { filterType: 'highpass', freq: 3800, volume: 0.05, delay: 0.24 });
    }

    playFeverStart() {
      const seq = [440, 554.37, 659.25, 880, 1108.73];
      seq.forEach((n, i) => {
        this._tone(n, 0.22, { type: 'sawtooth', volume: 0.08, delay: i * 0.045 });
      });
      this._tone(880, 0.55, { type: 'sine', endFreq: 1320, volume: 0.1, delay: 0.2 });
    }

    playRouletteTick() {
      this._tone(740, 0.04, { type: 'square', endFreq: 520, volume: 0.045 });
    }

    playRegionLock() {
      this._tone(440, 0.16, { type: 'triangle', volume: 0.14 });
      this._tone(659.25, 0.22, { type: 'triangle', volume: 0.14, delay: 0.09 });
      this._tone(880, 0.36, { type: 'sine', volume: 0.16, delay: 0.18 });
    }

    playDayClear() {
      const seq = [523.25, 659.25, 783.99, 1046.5];
      seq.forEach((n, i) => {
        this._tone(n, 0.32, { type: 'triangle', volume: 0.13, delay: i * 0.09 });
      });
    }

    playMotherAngry() {
      this._tone(180, 0.28, { type: 'sawtooth', endFreq: 95, volume: 0.14 });
      this._tone(135, 0.36, { type: 'sawtooth', endFreq: 72, volume: 0.14, delay: 0.12 });
    }

    playCoin() {
      this._tone(987.77, 0.09, { type: 'sine', volume: 0.11 });
      this._tone(1318.51, 0.18, { type: 'sine', volume: 0.11, delay: 0.065 });
    }

    playGameOver() {
      const seq = [392.0, 349.23, 311.13, 261.63];
      seq.forEach((n, i) => {
        this._tone(n, 0.42, { type: 'sawtooth', endFreq: n * 0.92, volume: 0.1, delay: i * 0.2 });
      });
    }

    playFootstep() {
      const pitch = 78 + Math.random() * 22;
      this._tone(pitch, 0.06, { type: 'sine', endFreq: 42, volume: 0.055 });
      this._noise(0.05, { filterType: 'lowpass', freq: 420, volume: 0.035 });
    }

    playBell() {
      this._tone(1046.5, 0.65, { type: 'sine', endFreq: 1038, volume: 0.14 });
      this._tone(2093.0, 0.45, { type: 'triangle', endFreq: 2070, volume: 0.07 });
      this._tone(3136.0, 0.32, { type: 'sine', volume: 0.035 });
    }

    playCooldownReady() {
      this._tone(880, 0.06, { type: 'triangle', endFreq: 1120, volume: 0.045 });
    }

    playSelect() {
      this._tone(620, 0.06, { type: 'sine', endFreq: 780, volume: 0.08 });
    }

    playForgeConfirm() {
      const notes = [392.0, 523.25, 659.25, 783.99];
      notes.forEach((n, i) => {
        this._tone(n, 0.34, { type: 'triangle', volume: 0.11, delay: i * 0.05 });
      });
    }

    playClockworkRewind() {
      // 빠른 태엽 째깍 5연타 + 상승 황금 시간 역행 아르페지오
      for (let i = 0; i < 5; i++) {
        this._sharpTone(1650 - i * 110, 0.04, { type: 'square', volume: 0.055, delay: i * 0.055 });
      }
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98];
      notes.forEach((n, i) => {
        this._tone(n, 0.38, { type: 'triangle', volume: 0.1, delay: 0.24 + i * 0.055 });
      });
      this._noise(0.28, { filterType: 'highpass', freq: 3400, volume: 0.05, delay: 0.28 });
    }

    playMilitaryEnding() {
      // 장엄·쓸쓸한 군대 나팔(말뚝 엔딩) 4음
      const notes = [392.0, 392.0, 329.63, 261.63];
      const durs = [0.28, 0.28, 0.42, 0.95];
      const delays = [0.0, 0.32, 0.64, 1.12];
      notes.forEach((n, i) => {
        this._tone(n, durs[i], { type: 'sawtooth', volume: 0.08, delay: delays[i] });
        this._tone(n * 0.5, durs[i], { type: 'triangle', volume: 0.08, delay: delays[i] });
      });
    }

    playNobelEnding() {
      // 스톡홀름 시상식 웅장한 금관·하프 승리 팡파르
      const fanfare = [
        [261.63, 0.0, 0.32], [392.0, 0.18, 0.32], [523.25, 0.36, 0.32],
        [659.25, 0.56, 0.42], [783.99, 0.80, 0.46], [1046.5, 1.08, 1.15]
      ];
      fanfare.forEach(([f, d, dur]) => {
        this._tone(f, dur, { type: 'triangle', volume: 0.12, delay: d });
        this._tone(f * 0.5, dur, { type: 'sine', volume: 0.09, delay: d });
      });
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((n, idx) => {
        this._tone(n, 0.55, { type: 'sine', volume: 0.07, delay: 1.08 + idx * 0.04 });
      });
      this._noise(0.45, { filterType: 'highpass', freq: 4200, volume: 0.045, delay: 1.08 });
    }
  }

  window.UnivForge.Audio = new SoundManager();
})();
