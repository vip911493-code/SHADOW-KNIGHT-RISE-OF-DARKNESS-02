export const MENU_THEME_TRACK_URL =
  '/assets/aistudio/openmindaudio-fantasy-cinematic-background-mythic-world-469173_581a3322.mp3';

export class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;
  private musicMuted: boolean = false;
  private musicVolume: number = 0.72;
  private noiseBuffer: AudioBuffer | null = null;

  // Uploaded MP3 menu theme player & smooth rAF fader
  private menuAudio: HTMLAudioElement | null = null;
  private musicActive: boolean = false;
  private pendingAutoplay: boolean = false;
  private fadeRafId: number | null = null;
  private gestureListenerAttached: boolean = false;

  // Dynamic Web Audio battle / boss music
  private battleGain: GainNode | null = null;
  private battleActive: boolean = false;
  private battleBoss: boolean = false;
  private battleEnraged: boolean = false;
  private battleDucked: boolean = false;
  private battleTimerId: number | null = null;
  private battleStep: number = 0;

  // Intro screen dark ambience
  private introGain: GainNode | null = null;
  private introActive: boolean = false;
  private introTimerId: number | null = null;
  private introStep: number = 0;

  constructor(initialMuted = false) {
    this.muted = initialMuted;
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    this.syncAllMusicGains();
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMusicMuted(muted: boolean) {
    this.musicMuted = muted;
    this.syncAllMusicGains();
  }

  public isMusicMuted(): boolean {
    return this.musicMuted;
  }

  public setMusicVolume(volume: number) {
    const clamped = Number.isFinite(volume) ? Math.max(0, Math.min(1, volume)) : 0.72;
    this.musicVolume = clamped;
    this.syncAllMusicGains(true);
  }

  public getMusicVolume(): number {
    return this.musicVolume;
  }

  private getEffectiveMusicFactor(): number {
    if (this.muted || this.musicMuted) return 0;
    return this.musicVolume;
  }

  private ensureMenuAudio(): HTMLAudioElement | null {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
    if (!this.menuAudio) {
      const audio = new Audio(MENU_THEME_TRACK_URL);
      audio.loop = true;
      audio.preload = 'auto';
      audio.volume = 0;
      this.menuAudio = audio;
    }
    return this.menuAudio;
  }

  private attachGestureRetry() {
    if (typeof window === 'undefined' || this.gestureListenerAttached) return;
    this.gestureListenerAttached = true;
    const onFirstGesture = () => {
      this.gestureListenerAttached = false;
      window.removeEventListener('pointerdown', onFirstGesture, true);
      window.removeEventListener('keydown', onFirstGesture, true);
      window.removeEventListener('touchstart', onFirstGesture, true);
      this.unlock();
      if (this.musicActive && this.pendingAutoplay) {
        this.pendingAutoplay = false;
        this.startLobbyMusic();
      }
      if (this.introActive) {
        this.startIntroAmbience();
      }
      if (this.battleActive) {
        this.startBattleMusic(this.battleBoss, this.battleEnraged);
      }
    };
    window.addEventListener('pointerdown', onFirstGesture, { capture: true, passive: true });
    window.addEventListener('keydown', onFirstGesture, { capture: true, passive: true });
    window.addEventListener('touchstart', onFirstGesture, { capture: true, passive: true });
  }

  private fadeMenuVolume(targetVolume: number, durationMs: number, pauseAtZero = false) {
    const audio = this.menuAudio;
    if (!audio || typeof window === 'undefined') return;

    if (this.fadeRafId !== null) {
      window.cancelAnimationFrame(this.fadeRafId);
      this.fadeRafId = null;
    }

    const startVol = audio.volume;
    const clampedTarget = Math.max(0, Math.min(1, targetVolume));
    if (durationMs <= 16 || Math.abs(startVol - clampedTarget) < 0.005) {
      audio.volume = clampedTarget;
      if (pauseAtZero && clampedTarget === 0 && !audio.paused) {
        audio.pause();
      }
      return;
    }

    const startTime = performance.now();
    const step = (now: number) => {
      if (!this.menuAudio) {
        this.fadeRafId = null;
        return;
      }
      const progress = Math.min(1, (now - startTime) / durationMs);
      // Smooth ease-out curve for natural cinematic fade
      const eased = 1 - Math.pow(1 - progress, 2);
      this.menuAudio.volume = Math.max(
        0,
        Math.min(1, startVol + (clampedTarget - startVol) * eased)
      );
      if (progress < 1) {
        this.fadeRafId = window.requestAnimationFrame(step);
      } else {
        this.fadeRafId = null;
        this.menuAudio.volume = clampedTarget;
        if (pauseAtZero && clampedTarget === 0 && !this.menuAudio.paused) {
          this.menuAudio.pause();
        }
      }
    };
    this.fadeRafId = window.requestAnimationFrame(step);
  }

  private syncAllMusicGains(immediateSlider = false) {
    const factor = this.getEffectiveMusicFactor();

    if (this.menuAudio) {
      if (this.musicActive && factor > 0) {
        if (this.menuAudio.paused) {
          void this.menuAudio
            .play()
            .then(() => {
              this.pendingAutoplay = false;
              if (this.musicActive) {
                this.fadeMenuVolume(
                  this.getEffectiveMusicFactor(),
                  immediateSlider ? 80 : 750,
                  false
                );
              }
            })
            .catch(() => {
              this.pendingAutoplay = true;
              this.attachGestureRetry();
            });
        } else {
          this.fadeMenuVolume(factor, immediateSlider ? 60 : 320, false);
        }
      } else {
        this.fadeMenuVolume(0, immediateSlider ? 80 : 500, true);
      }
    }

    if (this.ctx) {
      if (this.battleGain) {
        const battleTarget =
          factor <= 0 || !this.battleActive
            ? 0.0001
            : (this.battleBoss ? 0.24 : 0.19) * factor * (this.battleDucked ? 0.28 : 1);
        try {
          this.battleGain.gain.setTargetAtTime(
            Math.max(0.0001, battleTarget),
            this.ctx.currentTime,
            immediateSlider ? 0.05 : 0.22
          );
        } catch {
          this.battleGain.gain.value = Math.max(0.0001, battleTarget);
        }
      }
      if (this.introGain) {
        const targetIntro =
          factor <= 0 || !this.introActive ? 0.0001 : 0.2 * factor;
        try {
          this.introGain.gain.setTargetAtTime(
            Math.max(0.0001, targetIntro),
            this.ctx.currentTime,
            immediateSlider ? 0.05 : 0.2
          );
        } catch {
          this.introGain.gain.value = Math.max(0.0001, targetIntro);
        }
      }
    }
  }

  public unlock() {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    if (this.musicActive && this.pendingAutoplay && this.getEffectiveMusicFactor() > 0) {
      this.pendingAutoplay = false;
      this.startLobbyMusic();
    }
  }

  private ensureCtx(): AudioContext | null {
    if (this.muted) return null;
    if (!this.ctx) {
      this.unlock();
    }
    if (!this.ctx || this.ctx.state !== 'running') return null;
    if (!this.noiseBuffer) {
      const length = this.ctx.sampleRate * 0.4;
      const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buffer;
    }
    return this.ctx;
  }

  public playSlash(comboStep: 1 | 2 | 3) {
    const ctx = this.ensureCtx();
    if (!ctx || !this.noiseBuffer) return;

    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    const baseFreq = comboStep === 3 ? 650 : comboStep === 2 ? 1150 : 950;
    filter.frequency.setValueAtTime(baseFreq * 1.6, now);
    filter.frequency.exponentialRampToValueAtTime(baseFreq * 0.45, now + 0.13);
    filter.Q.value = 1.6;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(comboStep === 3 ? 0.22 : 0.15, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + (comboStep === 3 ? 0.18 : 0.13));

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
    src.stop(now + 0.2);

    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    const ringFreq = comboStep === 3 ? 420 : comboStep === 2 ? 620 : 540;
    osc.frequency.setValueAtTime(ringFreq, now);
    osc.frequency.exponentialRampToValueAtTime(ringFreq * 0.4, now + 0.11);
    const oscGain = ctx.createGain();
    oscGain.gain.setValueAtTime(0.05, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  public playHit(heavy: boolean, killed: boolean) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = heavy ? 'sawtooth' : 'triangle';
    osc.frequency.setValueAtTime(heavy ? 175 : 240, now);
    osc.frequency.exponentialRampToValueAtTime(heavy ? 48 : 72, now + (heavy ? 0.14 : 0.09));

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(heavy ? 0.24 : 0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + (heavy ? 0.15 : 0.1));

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.16);

    if (killed) {
      const chime = ctx.createOscillator();
      chime.type = 'sine';
      chime.frequency.setValueAtTime(520, now + 0.02);
      chime.frequency.exponentialRampToValueAtTime(880, now + 0.15);
      const cGain = ctx.createGain();
      cGain.gain.setValueAtTime(0.07, now + 0.02);
      cGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      chime.connect(cGain);
      cGain.connect(ctx.destination);
      chime.start(now + 0.02);
      chime.stop(now + 0.17);
    }
  }

  public playJump() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(410, now + 0.11);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  public playLand() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.exponentialRampToValueAtTime(45, now + 0.07);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.07, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  public playDash() {
    const ctx = this.ensureCtx();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(1400, now);
    filter.frequency.exponentialRampToValueAtTime(400, now + 0.14);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
    src.stop(now + 0.16);
  }

  public playHurt() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.exponentialRampToValueAtTime(55, now + 0.2);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.23);
  }

  public playTelegraph(isBoss: boolean) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = isBoss ? 'sawtooth' : 'triangle';
    osc.frequency.setValueAtTime(isBoss ? 220 : 380, now);
    osc.frequency.exponentialRampToValueAtTime(isBoss ? 330 : 540, now + 0.14);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  public playBossSpawn() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const freqs = [65.4, 98.0, 130.8];
    freqs.forEach((freq) => {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.92, now + 0.85);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(600, now);
      filter.frequency.exponentialRampToValueAtTime(180, now + 0.85);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.12, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.9);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.92);
    });
  }

  public playBossDash() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.24);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.27);
  }

  public playBossEnrage() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    [98, 146.8, 196].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      const t0 = now + i * 0.04;
      osc.frequency.setValueAtTime(freq, t0);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.45, t0 + 0.36);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.14, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.42);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.44);
    });
  }

  public playParry() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(980, now);
    osc.frequency.exponentialRampToValueAtTime(1480, now + 0.08);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  public playPurchase() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      const t0 = now + i * 0.06;
      osc.frequency.setValueAtTime(freq, t0);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.09, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.2);
    });
  }

  public playShoot() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'square';
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.08);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  public playSkill(slot: 1 | 2 | 3) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    const base = slot === 1 ? 360 : slot === 2 ? 260 : 480;
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(slot === 2 ? 120 : base * 1.45, now + 0.18);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.23);
  }

  public playSlam() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(95, now);
    osc.frequency.exponentialRampToValueAtTime(34, now + 0.34);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.37);
  }

  public playCoin() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.exponentialRampToValueAtTime(1320, now + 0.06);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  public playUlt() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    [60, 120, 240].forEach((freq) => {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.55, now + 0.5);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.52);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.54);
    });
  }

  public playHealOrb() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(660, now);
    osc.frequency.exponentialRampToValueAtTime(990, now + 0.1);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  public playTeleport() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(480, now);
    osc.frequency.exponentialRampToValueAtTime(160, now + 0.16);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.19);
  }

  public playLoot(rarity: number) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    const base = 500 + rarity * 150;
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 1.35, now + 0.18);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.23);
  }

  public playCrit() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(120, now + 0.08);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  public playUnlock() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      const t0 = now + i * 0.06;
      osc.frequency.setValueAtTime(freq, t0);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.1, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.25);
    });
  }

  public playLevelUp() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [329.63, 440, 554.37];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      const t0 = now + i * 0.08;
      osc.frequency.setValueAtTime(freq, t0);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(0.11, t0 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.38);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.4);
    });
  }

  public playVictory() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [293.66, 369.99, 440, 587.33];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      const t0 = now + i * 0.09;
      osc.frequency.setValueAtTime(freq, t0);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(0.12, t0 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.55);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.56);
    });
  }

  public playDefeat() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [220, 196, 164.8, 130.8];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      const t0 = now + i * 0.14;
      osc.frequency.setValueAtTime(freq, t0);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.12, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.45);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.46);
    });
  }

  public playIntroStart() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    [55, 110, 164.81, 220].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx === 0 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.03);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.015, now + 0.7);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(900, now);
      filter.frequency.exponentialRampToValueAtTime(240, now + 0.75);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, now + idx * 0.03);
      gain.gain.linearRampToValueAtTime(idx === 0 ? 0.14 : 0.08, now + idx * 0.03 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.78);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.03);
      osc.stop(now + 0.8);
    });

    if (this.noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const bandpass = ctx.createBiquadFilter();
      bandpass.type = 'bandpass';
      bandpass.frequency.setValueAtTime(1600, now);
      bandpass.frequency.exponentialRampToValueAtTime(3400, now + 0.22);
      bandpass.Q.value = 3.2;

      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.001, now);
      nGain.gain.linearRampToValueAtTime(0.11, now + 0.03);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

      src.connect(bandpass);
      bandpass.connect(nGain);
      nGain.connect(ctx.destination);
      src.start(now);
      src.stop(now + 0.3);
    }
  }

  public playUiClick() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(280, now + 0.045);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  public playSpinTick() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(760, now);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.03);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.04);
  }

  public playSpinWin(rarity: 'Rare' | 'Epic' | 'Legendary' | 'Mythic') {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes =
      rarity === 'Mythic'
        ? [392, 523.25, 659.25, 783.99, 1046.5]
        : rarity === 'Legendary'
        ? [349.23, 440, 587.33, 880]
        : rarity === 'Epic'
        ? [329.63, 440, 659.25]
        : [293.66, 392, 523.25];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = rarity === 'Mythic' || rarity === 'Legendary' ? 'sawtooth' : 'triangle';
      const t0 = now + i * 0.065;
      osc.frequency.setValueAtTime(freq, t0);
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2200, t0);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(0.11, t0 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.42);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.45);
    });
  }

  public playUniqueSkill(rarity: 'Rare' | 'Epic' | 'Legendary' | 'Mythic') {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const base =
      rarity === 'Mythic' ? 110 : rarity === 'Legendary' ? 146.83 : rarity === 'Epic' ? 196 : 246.94;
    [base, base * 1.5, base * 2].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx === 0 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.025);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.35, now + 0.28);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.1, now + idx * 0.025);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.025);
      osc.stop(now + 0.36);
    });
  }

  public playLegendaryActiveSkill(heroId: string) {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;

    const triggerTone = (
      type: OscillatorType,
      f0: number,
      f1: number,
      dur: number,
      vol: number,
      delay = 0
    ) => {
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(f0, now + delay);
      osc.frequency.exponentialRampToValueAtTime(Math.max(24, f1), now + delay + dur);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, now + delay);
      gain.gain.linearRampToValueAtTime(vol, now + delay + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + delay);
      osc.stop(now + delay + dur + 0.02);
    };

    switch (heroId) {
      case 'shadow-king':
        triggerTone('sawtooth', 165, 58, 0.34, 0.14);
        triggerTone('triangle', 495, 247, 0.25, 0.08, 0.04);
        break;
      case 'dragon-slayer':
        triggerTone('sawtooth', 240, 88, 0.28, 0.13);
        triggerTone('square', 620, 320, 0.16, 0.06, 0.03);
        break;
      case 'ice-reaper':
        triggerTone('sine', 1240, 680, 0.28, 0.09);
        triggerTone('triangle', 1760, 1320, 0.24, 0.07, 0.05);
        break;
      case 'flame-warrior':
        triggerTone('sawtooth', 190, 68, 0.32, 0.13);
        triggerTone('triangle', 340, 140, 0.28, 0.09, 0.03);
        break;
      case 'demon-hunter':
        triggerTone('square', 540, 210, 0.14, 0.09);
        triggerTone('square', 680, 260, 0.14, 0.09, 0.07);
        break;
      case 'holy-knight':
        triggerTone('triangle', 440, 660, 0.32, 0.1);
        triggerTone('sine', 880, 1100, 0.3, 0.07, 0.04);
        break;
      case 'death-knight':
        triggerTone('sawtooth', 140, 48, 0.36, 0.13);
        triggerTone('sine', 370, 185, 0.3, 0.08, 0.05);
        break;
      case 'thunder-lord':
        triggerTone('sawtooth', 980, 180, 0.18, 0.11);
        triggerTone('square', 1480, 340, 0.16, 0.07, 0.05);
        break;
      case 'phoenix-knight':
        triggerTone('triangle', 392, 784, 0.28, 0.1);
        triggerTone('sawtooth', 260, 520, 0.24, 0.08, 0.04);
        break;
      case 'void-warrior':
      default:
        triggerTone('sine', 620, 92, 0.32, 0.12);
        triggerTone('sawtooth', 310, 115, 0.26, 0.08, 0.04);
        break;
    }

    if (this.noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(heroId === 'ice-reaper' ? 2800 : 1200, now);
      bp.Q.value = 1.6;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.08, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      src.connect(bp);
      bp.connect(ng);
      ng.connect(ctx.destination);
      src.start(now);
      src.stop(now + 0.2);
    }
  }

  public playLegendaryUltimate(heroId: string) {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;

    const addVoice = (
      type: OscillatorType,
      f0: number,
      f1: number,
      dur: number,
      vol: number,
      delay = 0
    ) => {
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(f0, now + delay);
      osc.frequency.exponentialRampToValueAtTime(Math.max(24, f1), now + delay + dur);
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2600, now + delay);
      filter.frequency.exponentialRampToValueAtTime(420, now + delay + dur);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, now + delay);
      gain.gain.linearRampToValueAtTime(vol, now + delay + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + delay);
      osc.stop(now + delay + dur + 0.03);
    };

    switch (heroId) {
      case 'shadow-king':
        addVoice('sawtooth', 73.42, 46, 0.72, 0.18);
        addVoice('triangle', 220, 146.83, 0.55, 0.11, 0.08);
        addVoice('sawtooth', 440, 293.66, 0.45, 0.08, 0.18);
        break;
      case 'dragon-slayer':
        addVoice('sawtooth', 110, 52, 0.75, 0.17);
        addVoice('sawtooth', 165, 82, 0.68, 0.13, 0.06);
        addVoice('triangle', 330, 196, 0.45, 0.09, 0.14);
        break;
      case 'ice-reaper':
        [880, 1174.66, 1567.98, 2093].forEach((freq, idx) =>
          addVoice(idx === 0 ? 'triangle' : 'sine', freq, freq * 0.72, 0.52, 0.09, idx * 0.06)
        );
        addVoice('sawtooth', 146.83, 65, 0.65, 0.12, 0.04);
        break;
      case 'flame-warrior':
        addVoice('sawtooth', 98, 48, 0.78, 0.17);
        addVoice('sawtooth', 260, 520, 0.45, 0.1, 0.08);
        addVoice('triangle', 392, 196, 0.48, 0.09, 0.18);
        break;
      case 'demon-hunter':
        [0, 0.08, 0.16, 0.25].forEach((d, idx) =>
          addVoice('square', 460 + idx * 110, 150, 0.18, 0.1, d)
        );
        addVoice('sawtooth', 110, 48, 0.65, 0.16, 0.22);
        break;
      case 'holy-knight':
        [293.66, 440, 587.33, 880].forEach((freq, idx) =>
          addVoice('triangle', freq, freq * 1.02, 0.68, 0.11, idx * 0.05)
        );
        break;
      case 'death-knight':
        addVoice('sawtooth', 65.41, 41.2, 0.78, 0.17);
        addVoice('sine', 311.13, 155.56, 0.62, 0.11, 0.06);
        addVoice('triangle', 466.16, 233.08, 0.5, 0.08, 0.16);
        break;
      case 'thunder-lord':
        [0, 0.11, 0.24].forEach((d, idx) =>
          addVoice('sawtooth', 1320 - idx * 140, 120, 0.24, 0.12, d)
        );
        addVoice('sawtooth', 82, 42, 0.72, 0.16);
        break;
      case 'phoenix-knight':
        [261.63, 392, 523.25, 783.99].forEach((freq, idx) =>
          addVoice('triangle', freq, freq * 1.25, 0.56, 0.1, idx * 0.055)
        );
        addVoice('sawtooth', 130.81, 261.63, 0.52, 0.12);
        break;
      case 'void-warrior':
      default:
        addVoice('sine', 780, 52, 0.78, 0.17);
        addVoice('sawtooth', 196, 49, 0.72, 0.14, 0.06);
        addVoice('triangle', 587.33, 110, 0.58, 0.09, 0.15);
        break;
    }

    if (this.noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const lp = ctx.createBiquadFilter();
      lp.type = 'bandpass';
      lp.frequency.setValueAtTime(heroId === 'ice-reaper' ? 3200 : 950, now);
      lp.Q.value = 0.9;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.14, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.52);
      src.connect(lp);
      lp.connect(ng);
      ng.connect(ctx.destination);
      src.start(now);
      src.stop(now + 0.54);
    }
  }

  /**
   * Plays the uploaded Shadow Knight cinematic dark-fantasy MP3 soundtrack continuously across
   * the main menu and all menu sub-screens with seamless looping and smooth fade-in.
   */
  public startLobbyMusic() {
    if (typeof window === 'undefined') return;
    this.musicActive = true;
    const audio = this.ensureMenuAudio();
    if (!audio) return;

    const target = this.getEffectiveMusicFactor();
    if (target <= 0) {
      this.syncAllMusicGains();
      return;
    }

    // Already playing seamlessly across menu navigation — just ensure settled volume
    if (!audio.paused) {
      this.pendingAutoplay = false;
      this.fadeMenuVolume(target, 350, false);
      return;
    }

    void audio
      .play()
      .then(() => {
        this.pendingAutoplay = false;
        if (this.musicActive) {
          this.fadeMenuVolume(this.getEffectiveMusicFactor(), 900, false);
        }
      })
      .catch(() => {
        this.pendingAutoplay = true;
        this.attachGestureRetry();
      });
  }

  public stopLobbyMusic(immediate = false) {
    this.musicActive = false;
    this.pendingAutoplay = false;
    if (!this.menuAudio) return;
    this.fadeMenuVolume(0, immediate ? 0 : 600, true);
  }

  /**
   * Starts dynamic dark-fantasy combat percussion & orchestral score, escalating automatically
   * into intense boss battle scoring when a boss is active or enraged.
   */
  public startBattleMusic(isBoss = false, isEnraged = false) {
    if (typeof window === 'undefined') return;
    this.battleActive = true;
    this.battleBoss = isBoss;
    this.battleEnraged = isEnraged;
    this.battleDucked = false;
    this.unlock();

    const ctx = this.ctx;
    if (!ctx) return;

    if (!this.battleGain) {
      this.battleGain = ctx.createGain();
      this.battleGain.gain.value = 0.0001;
      this.battleGain.connect(ctx.destination);
    }
    this.syncAllMusicGains();

    if (this.battleTimerId !== null) return;

    const battleBassSeq = [73.42, 73.42, 87.31, 73.42, 65.41, 65.41, 58.27, 55.0]; // Dm -> F -> C -> Bb -> A
    const bossBassSeq = [73.42, 77.78, 82.41, 73.42, 58.27, 65.41, 69.3, 55.0]; // Phrygian boss ostinato
    const stringMotif = [293.66, 349.23, 440.0, 392.0, 329.63, 349.23, 293.66, 277.18];

    const tickStep = () => {
      if (!this.battleActive || !this.ctx || !this.battleGain) return;
      if (this.ctx.state !== 'running' || this.muted || this.musicMuted) return;

      const now = this.ctx.currentTime;
      const step = this.battleStep++;
      const boss = this.battleBoss;
      const enraged = this.battleEnraged;
      const stepDur = boss ? (enraged ? 0.15 : 0.165) : 0.2;

      // 1. Epic war drum kick on strong pulses (faster double-kick in boss mode)
      const isKick = boss ? step % 2 === 0 || (enraged && step % 4 === 3) : step % 4 === 0 || step % 4 === 2;
      if (isKick) {
        const kick = this.ctx.createOscillator();
        kick.type = 'sine';
        kick.frequency.setValueAtTime(boss ? 118 : 102, now);
        kick.frequency.exponentialRampToValueAtTime(36, now + 0.14);
        const kGain = this.ctx.createGain();
        kGain.gain.setValueAtTime(0.001, now);
        kGain.gain.linearRampToValueAtTime(boss ? 0.42 : 0.34, now + 0.01);
        kGain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
        kick.connect(kGain);
        kGain.connect(this.battleGain);
        kick.start(now);
        kick.stop(now + 0.18);
      }

      // 2. Metallic war snare / rim accent
      const isSnare = boss ? step % 4 === 2 : step % 4 === 2;
      if (isSnare && this.noiseBuffer) {
        const nSrc = this.ctx.createBufferSource();
        nSrc.buffer = this.noiseBuffer;
        const hp = this.ctx.createBiquadFilter();
        hp.type = 'bandpass';
        hp.frequency.setValueAtTime(boss ? 1150 : 920, now);
        hp.Q.value = 1.1;
        const nGain = this.ctx.createGain();
        nGain.gain.setValueAtTime(boss ? 0.18 : 0.12, now);
        nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        nSrc.connect(hp);
        hp.connect(nGain);
        nGain.connect(this.battleGain);
        nSrc.start(now);
        nSrc.stop(now + 0.13);
      }

      // 3. Driving dark bass ostinato
      const bassArr = boss ? bossBassSeq : battleBassSeq;
      const bassFreq = bassArr[step % bassArr.length];
      const bassOsc = this.ctx.createOscillator();
      bassOsc.type = 'sawtooth';
      bassOsc.frequency.setValueAtTime(bassFreq, now);
      const bFilter = this.ctx.createBiquadFilter();
      bFilter.type = 'lowpass';
      bFilter.frequency.setValueAtTime(boss ? 420 : 280, now);
      bFilter.frequency.exponentialRampToValueAtTime(140, now + stepDur * 0.9);
      const bGain = this.ctx.createGain();
      bGain.gain.setValueAtTime(0.001, now);
      bGain.gain.linearRampToValueAtTime(boss ? 0.24 : 0.19, now + 0.015);
      bGain.gain.exponentialRampToValueAtTime(0.001, now + stepDur * 0.95);
      bassOsc.connect(bFilter);
      bFilter.connect(bGain);
      bGain.connect(this.battleGain);
      bassOsc.start(now);
      bassOsc.stop(now + stepDur);

      // 4. Dramatic strings / dark choir pad on every 4th step (intensified for bosses)
      if (step % 4 === 0) {
        const lead = stringMotif[(step >> 2) % stringMotif.length];
        const chord = boss ? [lead, lead * 1.1892, lead * 1.498] : [lead, lead * 1.498];
        chord.forEach((freq, idx) => {
          if (!this.ctx || !this.battleGain) return;
          const osc = this.ctx.createOscillator();
          osc.type = idx === 0 ? 'sawtooth' : 'triangle';
          osc.frequency.setValueAtTime(freq, now);
          const filter = this.ctx.createBiquadFilter();
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(boss ? 1150 : 780, now);
          filter.frequency.linearRampToValueAtTime(480, now + 0.65);
          const env = this.ctx.createGain();
          env.gain.setValueAtTime(0.001, now);
          env.gain.linearRampToValueAtTime(boss ? 0.085 : 0.055, now + 0.09);
          env.gain.exponentialRampToValueAtTime(0.001, now + 0.72);
          osc.connect(filter);
          filter.connect(env);
          env.connect(this.battleGain);
          osc.start(now);
          osc.stop(now + 0.74);
        });
      }
    };

    const startScheduler = () => {
      if (this.battleTimerId !== null) {
        window.clearInterval(this.battleTimerId);
      }
      tickStep();
      const intervalMs = this.battleBoss ? (this.battleEnraged ? 150 : 165) : 195;
      this.battleTimerId = window.setInterval(tickStep, intervalMs);
    };

    if (ctx.state === 'running') {
      startScheduler();
    } else {
      void ctx.resume().then(() => {
        if (this.battleActive) {
          this.syncAllMusicGains();
          startScheduler();
        }
      });
    }
  }

  public setBattleState(isBoss: boolean, isEnraged = false, ducked = false) {
    const bossChanged = this.battleBoss !== isBoss || this.battleEnraged !== isEnraged;
    this.battleBoss = isBoss;
    this.battleEnraged = isEnraged;
    this.battleDucked = ducked;
    if (this.battleActive && bossChanged && this.battleTimerId !== null) {
      window.clearInterval(this.battleTimerId);
      this.battleTimerId = null;
      this.startBattleMusic(isBoss, isEnraged);
    }
    this.syncAllMusicGains();
  }

  public stopBattleMusic() {
    this.battleActive = false;
    this.battleBoss = false;
    this.battleEnraged = false;
    this.battleDucked = false;
    if (this.battleTimerId !== null) {
      window.clearInterval(this.battleTimerId);
      this.battleTimerId = null;
    }
    this.syncAllMusicGains();
  }

  public startIntroAmbience() {
    if (typeof window === 'undefined') return;
    this.introActive = true;
    this.unlock();
    const ctx = this.ctx;
    if (!ctx) return;

    if (!this.introGain) {
      this.introGain = ctx.createGain();
      this.introGain.gain.value = 0.0001;
      this.introGain.connect(ctx.destination);
    }
    this.syncAllMusicGains();

    if (this.introTimerId !== null) return;

    const chords: ReadonlyArray<{ bass: number; pad: number[]; bell: number }> = [
      { bass: 55.0, pad: [110.0, 164.81, 220.0], bell: 440.0 },
      { bass: 58.27, pad: [116.54, 174.61, 220.0], bell: 349.23 },
      { bass: 51.91, pad: [103.83, 155.56, 207.65], bell: 392.0 },
      { bass: 55.0, pad: [110.0, 146.83, 220.0], bell: 329.63 },
    ];

    const scheduleIntroPhrase = () => {
      if (!this.introActive || !this.ctx || !this.introGain) return;
      if (this.ctx.state !== 'running' || this.muted || this.musicMuted) return;

      const now = this.ctx.currentTime;
      const chord = chords[this.introStep % chords.length];
      this.introStep += 1;

      const freqs = [chord.bass, ...chord.pad];
      freqs.forEach((freq, idx) => {
        if (!this.ctx || !this.introGain) return;
        const osc = this.ctx.createOscillator();
        osc.type = idx === 0 ? 'sawtooth' : idx === 1 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, now);

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(idx === 0 ? 150 : 320, now);
        filter.frequency.linearRampToValueAtTime(idx === 0 ? 220 : 520, now + 2.1);
        filter.frequency.linearRampToValueAtTime(idx === 0 ? 140 : 280, now + 4.1);

        const env = this.ctx.createGain();
        env.gain.setValueAtTime(0.0001, now);
        env.gain.linearRampToValueAtTime(idx === 0 ? 0.28 : 0.11, now + 1.1);
        env.gain.linearRampToValueAtTime(0.0001, now + 4.15);

        osc.connect(filter);
        filter.connect(env);
        env.connect(this.introGain);
        osc.start(now);
        osc.stop(now + 4.2);
      });

      const chime = ctx.createOscillator();
      chime.type = 'sine';
      chime.frequency.setValueAtTime(chord.bell, now + 0.6);
      const chimeEnv = ctx.createGain();
      chimeEnv.gain.setValueAtTime(0.0001, now + 0.6);
      chimeEnv.gain.linearRampToValueAtTime(0.08, now + 0.66);
      chimeEnv.gain.exponentialRampToValueAtTime(0.0001, now + 2.9);
      chime.connect(chimeEnv);
      chimeEnv.connect(this.introGain);
      chime.start(now + 0.6);
      chime.stop(now + 3.0);

      if (!this.noiseBuffer) {
        const length = ctx.sampleRate * 0.4;
        const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < length; i++) {
          data[i] = Math.random() * 2 - 1;
        }
        this.noiseBuffer = buffer;
      }
      const wind = ctx.createBufferSource();
      wind.buffer = this.noiseBuffer;
      wind.loop = true;
      const windFilter = ctx.createBiquadFilter();
      windFilter.type = 'bandpass';
      windFilter.frequency.setValueAtTime(280, now);
      windFilter.frequency.linearRampToValueAtTime(420, now + 2.0);
      windFilter.frequency.linearRampToValueAtTime(240, now + 4.0);
      windFilter.Q.value = 1.4;
      const windGain = ctx.createGain();
      windGain.gain.setValueAtTime(0.0001, now);
      windGain.gain.linearRampToValueAtTime(0.055, now + 1.2);
      windGain.gain.linearRampToValueAtTime(0.0001, now + 4.1);
      wind.connect(windFilter);
      windFilter.connect(windGain);
      windGain.connect(this.introGain);
      wind.start(now);
      wind.stop(now + 4.15);
    };

    if (ctx.state === 'running') {
      scheduleIntroPhrase();
    } else {
      void ctx.resume().then(() => {
        if (this.introActive) {
          this.syncAllMusicGains();
          scheduleIntroPhrase();
        }
      });
    }
    this.introTimerId = window.setInterval(scheduleIntroPhrase, 4200);
  }

  public stopIntroAmbience() {
    this.introActive = false;
    if (this.introTimerId !== null) {
      window.clearInterval(this.introTimerId);
      this.introTimerId = null;
    }
    this.syncAllMusicGains();
  }
}
