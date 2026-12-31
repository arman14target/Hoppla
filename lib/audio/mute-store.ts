const STORAGE_KEY = "hoppla.muted";

type Listener = () => void;

let muted = false;
let hydrated = false;
const listeners = new Set<Listener>();

function emit() {
  listeners.forEach((listener) => listener());
}

export function subscribeMute(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getMuteSnapshot(): boolean {
  return muted;
}

export function getMuteServerSnapshot(): boolean {
  return false;
}

export function hydrateMute(): void {
  if (hydrated || typeof window === "undefined") return;
  hydrated = true;
  try {
    muted = window.localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    muted = false;
  }
  emit();
}

export function setMuted(next: boolean): void {
  muted = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, next ? "1" : "0");
  } catch {
    // Keep the in-memory value when storage is unavailable.
  }
  emit();
}

export function isMuted(): boolean {
  return muted;
}
