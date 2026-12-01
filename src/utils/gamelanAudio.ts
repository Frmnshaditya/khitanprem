const BACKGROUND_TRACK_URL =
  '/assets/aistudio/Hamada_Helal_-_Mohamed_Nabina__mp3.pm__dfe8bfad.mp3';

// Hamada Helal - Mohamed Nabina:
// 00:00 - 00:10.5 = orchestral strings intro
// 00:10.5 - 01:02.0 = full double Reff ("Muhammad Nabina bi nuru hadina...")
const REFF_START_SEC = 10.5;
const REFF_END_SEC = 62.0;

class BackgroundTrackAudio {
  private audio: HTMLAudioElement | null = null;
  private isPlayingState = false;
  private volumeValue = 0.7;
  private hasStartedOnce = false;
  private lastPositionSec = REFF_START_SEC;
  private pendingSeekSec: number | null = null;
  private loopMonitorId: number | null = null;
  private onPlaybackChange?: (playing: boolean) => void;

  public setPlaybackChangeListener(cb: (playing: boolean) => void): void {
    this.onPlaybackChange = cb;
  }

  public preload(): void {
    const el = this.ensureAudio();
    if (el && el.readyState === 0) {
      try {
        el.load();
      } catch {
        // Ignore load errors on restricted environments
      }
    }
  }

  private clampToReff(sec: number): number {
    if (!Number.isFinite(sec) || sec < REFF_START_SEC || sec >= REFF_END_SEC - 0.35) {
      return REFF_START_SEC;
    }
    return sec;
  }

  private seekSafely(el: HTMLAudioElement, targetSec: number): void {
    const clamped = this.clampToReff(targetSec);
    this.lastPositionSec = clamped;

    if (el.readyState >= 1) {
      try {
        el.currentTime = clamped;
        this.pendingSeekSec = null;
      } catch {
        this.pendingSeekSec = clamped;
      }
    } else {
      this.pendingSeekSec = clamped;
    }
  }

  private enforceReffBounds = (): void => {
    const el = this.audio;
    if (!el || el.paused) return;

    const current = el.currentTime;
    if (current >= REFF_END_SEC || current < REFF_START_SEC - 0.5) {
      this.seekSafely(el, REFF_START_SEC);
    } else {
      this.lastPositionSec = current;
    }
  };

  private startLoopMonitor(): void {
    if (typeof window === 'undefined' || this.loopMonitorId !== null) return;
    this.loopMonitorId = window.setInterval(this.enforceReffBounds, 180);
  }

  private stopLoopMonitor(): void {
    if (typeof window === 'undefined' || this.loopMonitorId === null) return;
    window.clearInterval(this.loopMonitorId);
    this.loopMonitorId = null;
  }

  private ensureAudio(): HTMLAudioElement | null {
    if (typeof window === 'undefined') return null;
    if (this.audio) return this.audio;

    const el = new Audio(BACKGROUND_TRACK_URL);
    el.preload = 'auto';
    el.loop = false; // Managed manually between REFF_START_SEC and REFF_END_SEC
    try {
      el.volume = this.volumeValue;
    } catch {
      // iOS Safari treats HTMLAudioElement.volume as read-only
    }
    el.setAttribute('playsinline', 'true');
    el.setAttribute('webkit-playsinline', 'true');

    const applyPendingSeek = () => {
      if (this.pendingSeekSec !== null && el.readyState >= 1) {
        const target = this.pendingSeekSec;
        this.pendingSeekSec = null;
        try {
          el.currentTime = target;
        } catch {
          // Ignore seek errors
        }
      } else if (!this.hasStartedOnce && el.readyState >= 1 && el.currentTime < REFF_START_SEC) {
        try {
          el.currentTime = REFF_START_SEC;
        } catch {
          // Ignore seek errors
        }
      }
    };

    el.addEventListener('loadedmetadata', applyPendingSeek);
    el.addEventListener('canplay', applyPendingSeek);
    el.addEventListener('timeupdate', this.enforceReffBounds);

    el.addEventListener('ended', () => {
      this.seekSafely(el, REFF_START_SEC);
      if (this.isPlayingState) {
        void el.play().catch(() => {});
      }
    });

    el.addEventListener('play', () => {
      this.isPlayingState = true;
      this.hasStartedOnce = true;
      this.startLoopMonitor();
      this.onPlaybackChange?.(true);
    });

    el.addEventListener('pause', () => {
      if (el.currentTime >= REFF_START_SEC && el.currentTime < REFF_END_SEC - 0.35) {
        this.lastPositionSec = el.currentTime;
      }
      this.isPlayingState = false;
      this.stopLoopMonitor();
      this.onPlaybackChange?.(false);
    });

    this.audio = el;
    return el;
  }

  public start(): Promise<boolean> {
    const el = this.ensureAudio();
    if (!el) return Promise.resolve(false);

    try {
      el.volume = this.volumeValue;
    } catch {
      // iOS Safari volume is hardware-controlled
    }

    // Position inside the reff before playing
    if (!this.hasStartedOnce) {
      this.seekSafely(el, REFF_START_SEC);
    } else if (
      el.currentTime < REFF_START_SEC - 0.35 ||
      el.currentTime >= REFF_END_SEC - 0.35
    ) {
      this.seekSafely(el, this.clampToReff(this.lastPositionSec));
    }

    try {
      // Invoke play() synchronously inside the user gesture call stack for iOS Safari / Chrome
      const playPromise = el.play();
      if (playPromise && typeof playPromise.then === 'function') {
        return playPromise
          .then(() => {
            this.isPlayingState = true;
            this.hasStartedOnce = true;
            this.startLoopMonitor();
            return true;
          })
          .catch(() => {
            this.isPlayingState = false;
            this.stopLoopMonitor();
            return false;
          });
      }
      this.isPlayingState = true;
      this.hasStartedOnce = true;
      this.startLoopMonitor();
      return Promise.resolve(true);
    } catch {
      this.isPlayingState = false;
      this.stopLoopMonitor();
      return Promise.resolve(false);
    }
  }

  public pause(): void {
    this.isPlayingState = false;
    this.stopLoopMonitor();
    if (this.audio) {
      if (
        this.audio.currentTime >= REFF_START_SEC &&
        this.audio.currentTime < REFF_END_SEC - 0.35
      ) {
        this.lastPositionSec = this.audio.currentTime;
      }
      if (!this.audio.paused) {
        this.audio.pause();
      }
    }
  }

  public setVolume(value: number): void {
    this.volumeValue = Math.max(0, Math.min(1, value));
    if (this.audio) {
      try {
        this.audio.volume = this.volumeValue;
      } catch {
        // Ignore on iOS Safari
      }
    }
  }

  public getVolume(): number {
    return this.volumeValue;
  }

  public isPlaying(): boolean {
    return this.isPlayingState && Boolean(this.audio && !this.audio.paused);
  }
}

export const gamelanAudio = new BackgroundTrackAudio();
