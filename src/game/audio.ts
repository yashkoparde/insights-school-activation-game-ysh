export type SurfaceMaterial = 'tile' | 'carpet' | 'grass' | 'road';

type SoundId =
  | 'select'
  | 'step_tile'
  | 'step_grass'
  | 'step_carpet'
  | 'step_road'
  | 'bump'
  | 'door'
  | 'proximity'
  | 'interact'
  | 'dialogue'
  | 'mission_accept'
  | 'correct'
  | 'wrong'
  | 'xp'
  | 'achievement'
  | 'city_unlock'
  | 'mission_complete'
  | 'ambient';

export type VoiceId =
  | 'director_intro'
  | 'director_tip_discovery'
  | 'director_tip_outreach'
  | 'director_tip_curriculum'
  | 'director_tip_training'
  | 'director_tip_activation'
  | 'director_tip_expansion'
  | 'vikram_guide'
  | 'school_01_note'
  | 'school_02_note'
  | 'school_03_note'
  | 'ananya_hub'
  | 'ananya_module_done'
  | 'ananya_module_retry'
  | 'kulkarni_q1'
  | 'kulkarni_q1_ok'
  | 'kulkarni_q1_warn'
  | 'kulkarni_q2'
  | 'kulkarni_q2_ok'
  | 'kulkarni_q2_warn'
  | 'kulkarni_q3'
  | 'kulkarni_q3_ok'
  | 'kulkarni_q3_warn'
  | 'kulkarni_q4'
  | 'kulkarni_q4_ok'
  | 'kulkarni_q4_warn'
  | 'kulkarni_q5'
  | 'kulkarni_q5_ok'
  | 'kulkarni_q5_warn'
  | 'kulkarni_done'
  | 'kulkarni_step0'
  | 'kulkarni_step8'
  | 'train_review'
  | 'train_slides'
  | 'train_demo'
  | 'train_practice'
  | 'train_feedback'
  | 'rohan_step2'
  | 'act_step1_joshi'
  | 'act_step3_rohan'
  | 'act_step4_rohan'
  | 'act_step5_rohan'
  | 'act_step6_rohan'
  | 'student_aarav'
  | 'student_diya'
  | 'student_kabir'
  | 'student_meera'
  | 'act_student_q'
  | 'act_complete'
  | 'ending_narration';

const SOUND_URLS: Record<SoundId, string> = {
  select: '/audio/select.wav',
  step_tile: '/audio/step_tile.wav',
  step_grass: '/audio/step_grass.wav',
  step_carpet: '/audio/step_carpet.wav',
  step_road: '/audio/step_road.wav',
  bump: '/audio/bump.wav',
  door: '/audio/door.wav',
  proximity: '/audio/proximity.wav',
  interact: '/audio/interact.wav',
  dialogue: '/audio/dialogue.wav',
  mission_accept: '/audio/mission_accept.wav',
  correct: '/audio/correct.wav',
  wrong: '/audio/wrong.wav',
  xp: '/audio/xp.wav',
  achievement: '/audio/achievement.wav',
  city_unlock: '/audio/city_unlock.wav',
  mission_complete: '/audio/mission_complete.wav',
  ambient: '/audio/ambient.wav',
};

class GameAudioEngine {
  private ctx: AudioContext | null = null;
  private buffers = new Map<string, AudioBuffer>();
  private loading = new Map<string, Promise<AudioBuffer | null>>();
  private preloaded = false;
  private enabled = true;
  private ambientEnabled = false;
  private ambientSource: AudioBufferSourceNode | null = null;
  private ambientGain: GainNode | null = null;
  private voiceAudio: HTMLAudioElement | null = null;
  private voiceCache = new Map<string, HTMLAudioElement>();
  private pendingVoiceId: VoiceId | null = null;
  private voiceSeq = 0;
  private lastBumpTime = 0;
  private readonly voiceVersion = import.meta.env.DEV ? String(Date.now()) : 'belagavi-v4';

  private ensureContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this.preloaded) {
      this.preloaded = true;
      (Object.keys(SOUND_URLS) as SoundId[]).forEach((id) => {
        void this.loadUrl(id, SOUND_URLS[id]);
      });
    }
    return this.ctx;
  }

  private async loadUrl(cacheKey: string, url: string): Promise<AudioBuffer | null> {
    const existing = this.buffers.get(cacheKey);
    if (existing) return existing;

    const inflight = this.loading.get(cacheKey);
    if (inflight) return inflight;

    const ctx = this.ctx;
    if (!ctx) return null;

    const promise = fetch(url)
      .then((res) => (res.ok ? res.arrayBuffer() : Promise.reject(new Error(`HTTP ${res.status}`))))
      .then((buf) => ctx.decodeAudioData(buf))
      .then((decoded) => {
        this.buffers.set(cacheKey, decoded);
        return decoded;
      })
      .catch(() => null)
      .finally(() => {
        this.loading.delete(cacheKey);
      });

    this.loading.set(cacheKey, promise);
    return promise;
  }

  private playBuffer(id: SoundId, volume = 0.25, playbackRate = 1): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const startNode = (buffer: AudioBuffer) => {
      if (!this.enabled || !this.ctx) return;
      const play = () => {
        if (!this.enabled || !this.ctx) return;
        const source = this.ctx.createBufferSource();
        const gain = this.ctx.createGain();
        source.buffer = buffer;
        source.playbackRate.value = playbackRate;
        gain.gain.value = volume;
        source.connect(gain);
        gain.connect(this.ctx.destination);
        source.start();
      };
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().then(play).catch(() => {});
      } else {
        play();
      }
    };

    const buffer = this.buffers.get(id);
    if (buffer) {
      startNode(buffer);
      return;
    }

    void this.loadUrl(id, SOUND_URLS[id]).then((loaded) => {
      if (loaded) startNode(loaded);
    });
  }

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (!enabled) {
      this.stopAmbient();
      this.stopVoice();
    } else if (this.ambientEnabled) {
      this.startAmbient();
    }
  }

  public setAmbient(ambient: boolean): void {
    this.ambientEnabled = ambient;
    if (ambient && this.enabled) {
      this.startAmbient();
    } else {
      this.stopAmbient();
    }
  }

  public unlock(): void {
    this.ensureContext();
    if (this.pendingVoiceId && this.enabled) {
      const id = this.pendingVoiceId;
      this.pendingVoiceId = null;
      this.playVoice(id);
    }
  }

  public playVoice(voiceId: VoiceId): void {
    this.stopVoice();
    if (!this.enabled || typeof window === 'undefined') return;

    const seq = this.voiceSeq;
    const url = `/audio/voices/${voiceId}.wav?v=${this.voiceVersion}`;
    let el = this.voiceCache.get(voiceId);
    if (!el) {
      el = new Audio(url);
      el.preload = 'auto';
      this.voiceCache.set(voiceId, el);
    }

    try {
      el.pause();
      el.currentTime = 0;
    } catch {
      // Ignore seek error if not yet loaded
    }
    el.volume = 0.95;

    if (this.ambientGain && this.ctx) {
      this.ambientGain.gain.setTargetAtTime(0.05, this.ctx.currentTime, 0.08);
    }

    el.onended = () => {
      if (this.voiceAudio === el && seq === this.voiceSeq) {
        this.voiceAudio = null;
        if (this.ambientGain && this.ctx) {
          this.ambientGain.gain.setTargetAtTime(0.18, this.ctx.currentTime, 0.2);
        }
      }
    };

    this.voiceAudio = el;
    el.play().catch(() => {
      if (seq === this.voiceSeq) {
        this.pendingVoiceId = voiceId;
      }
    });
  }

  public stopVoice(): void {
    this.voiceSeq += 1;
    this.pendingVoiceId = null;
    if (this.voiceAudio) {
      try {
        this.voiceAudio.onended = null;
        this.voiceAudio.pause();
        this.voiceAudio.currentTime = 0;
      } catch {
        // Ignore already-stopped audio element
      }
      this.voiceAudio = null;
    }
    if (this.ambientGain && this.ctx) {
      this.ambientGain.gain.setTargetAtTime(0.18, this.ctx.currentTime, 0.15);
    }
  }

  public playSelect(): void {
    this.playBuffer('select', 0.22);
  }

  public playStep(surface: SurfaceMaterial = 'tile', sprinting = false): void {
    const vol = sprinting ? 0.2 : 0.14;
    const rate = 0.94 + Math.random() * 0.14;
    const soundId: SoundId =
      surface === 'grass'
        ? 'step_grass'
        : surface === 'carpet'
          ? 'step_carpet'
          : surface === 'road'
            ? 'step_road'
            : 'step_tile';
    this.playBuffer(soundId, vol, rate);
  }

  public playBump(): void {
    const now = performance.now();
    if (now - this.lastBumpTime < 220) return;
    this.lastBumpTime = now;
    this.playBuffer('bump', 0.24);
  }

  public playDoorTransition(): void {
    this.playBuffer('door', 0.24);
  }

  public playProximityPing(): void {
    this.playBuffer('proximity', 0.16);
  }

  public playInteract(): void {
    this.playBuffer('interact', 0.24);
  }

  public playDialogueBlip(pitchOffset = 0): void {
    const rate = Math.max(0.75, Math.min(1.35, 1 + pitchOffset / 600 + (Math.random() - 0.5) * 0.08));
    this.playBuffer('dialogue', 0.18, rate);
  }

  public playMissionAccept(): void {
    this.playBuffer('mission_accept', 0.28);
  }

  public playCorrect(): void {
    this.playBuffer('correct', 0.26);
  }

  public playWrong(): void {
    this.playBuffer('wrong', 0.22);
  }

  public playXp(): void {
    this.playBuffer('xp', 0.26);
  }

  public playAchievement(): void {
    this.playBuffer('achievement', 0.28);
  }

  public playCityUnlock(): void {
    this.playBuffer('city_unlock', 0.28);
  }

  public playMissionComplete(): void {
    this.playBuffer('mission_complete', 0.3);
  }

  private startAmbient(): void {
    if (this.ambientSource) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const startLoop = (buffer: AudioBuffer | null) => {
      if (!buffer || !this.enabled || !this.ambientEnabled || this.ambientSource || !this.ctx) return;
      const source = this.ctx.createBufferSource();
      const gain = this.ctx.createGain();
      source.buffer = buffer;
      source.loop = true;
      gain.gain.value = this.voiceAudio ? 0.05 : 0.18;
      source.connect(gain);
      gain.connect(this.ctx.destination);
      source.start();
      this.ambientSource = source;
      this.ambientGain = gain;
    };

    const cached = this.buffers.get('ambient');
    if (cached) {
      startLoop(cached);
    } else {
      void this.loadUrl('ambient', SOUND_URLS.ambient).then(startLoop);
    }
  }

  private stopAmbient(): void {
    if (this.ambientSource) {
      try {
        this.ambientSource.stop();
        this.ambientSource.disconnect();
      } catch {
        // Ignore already-stopped source
      }
      this.ambientSource = null;
    }
    if (this.ambientGain) {
      this.ambientGain.disconnect();
      this.ambientGain = null;
    }
  }
}

export const gameAudio = new GameAudioEngine();
