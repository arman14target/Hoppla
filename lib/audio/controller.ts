import { isPlayableAudio } from "@/lib/types";
import { withBasePath } from "@/lib/public-asset";
import { isMuted } from "./mute-store";

const SILENT_WAV =
  "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQEAAACAgA==";

type QueueItem = {
  src: string;
  pauseAfterMs: number;
};

class AudioController {
  private audio: HTMLAudioElement | null = null;
  private generation = 0;
  private unlockGeneration = 0;
  private queue: QueueItem[] = [];
  private unlocked = false;
  private playBlocked = false;
  private listeners = new Set<() => void>();

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  isUnlocked(): boolean {
    return this.unlocked;
  }

  wasPlayBlocked(): boolean {
    return this.playBlocked;
  }

  unlock(): void {
    const audio = this.ensureAudio();
    this.unlocked = true;
    this.playBlocked = false;
    this.emit();
    const unlockId = ++this.unlockGeneration;
    audio.src = SILENT_WAV;
    void audio.play().then(() => {
      // A later play() may already have replaced the silent clip.
      if (unlockId !== this.unlockGeneration) return;
      if (audio.src.startsWith("data:audio/wav")) {
        audio.pause();
      }
    }).catch(() => {
      // Unlock is best-effort; later play() calls still handle rejection.
    });
  }

  stop(): void {
    this.generation += 1;
    this.unlockGeneration += 1;
    this.queue = [];
    if (this.audio) {
      this.audio.pause();
      this.audio.removeAttribute("src");
      this.audio.load();
    }
  }

  playOne(path: string | null | undefined): void {
    this.playQueue([{ src: path ?? "", pauseAfterMs: 0 }]);
  }

  playQueue(items: Array<{ src: string | null | undefined; pauseAfterMs?: number }>): void {
    this.stop();
    if (isMuted()) return;

    this.queue = items
      .filter((item) => isPlayableAudio(item.src))
      .map((item) => ({
        src: item.src as string,
        pauseAfterMs: item.pauseAfterMs ?? 0,
      }));

    if (this.queue.length === 0) return;
    if (!this.unlocked) {
      this.playBlocked = true;
      this.emit();
      return;
    }

    const gen = this.generation;
    void this.playNext(gen);
  }

  preload(paths: Array<string | null | undefined>): void {
    if (isMuted() || typeof window === "undefined") return;
    paths.forEach((path) => {
      if (!isPlayableAudio(path)) return;
      const audio = new Audio();
      audio.preload = "auto";
      audio.src = withBasePath(path);
    });
  }

  private ensureAudio(): HTMLAudioElement {
    if (!this.audio) {
      this.audio = new Audio();
      this.audio.preload = "auto";
    }
    return this.audio;
  }

  private async playNext(gen: number): Promise<void> {
    if (gen !== this.generation || isMuted()) return;
    const next = this.queue.shift();
    if (!next) return;

    const audio = this.ensureAudio();
    audio.src = withBasePath(next.src);

    try {
      await audio.play();
      this.playBlocked = false;
    } catch (error) {
      if (gen !== this.generation) return;
      const blocked =
        error instanceof DOMException && error.name === "NotAllowedError";
      if (blocked) {
        this.playBlocked = true;
        this.unlocked = false;
        this.emit();
        this.queue = [];
        return;
      }
      // Missing or unplayable clip: skip it and keep the rest of the queue.
      await this.playNext(gen);
      return;
    }

    await new Promise<void>((resolve) => {
      const finish = () => {
        audio.removeEventListener("ended", finish);
        audio.removeEventListener("error", finish);
        resolve();
      };
      audio.addEventListener("ended", finish);
      audio.addEventListener("error", finish);
    });

    if (gen !== this.generation) return;

    if (next.pauseAfterMs > 0) {
      await new Promise((resolve) => setTimeout(resolve, next.pauseAfterMs));
    }

    if (gen !== this.generation) return;
    await this.playNext(gen);
  }

  private emit(): void {
    this.listeners.forEach((listener) => listener());
  }
}

export const audioController = new AudioController();
