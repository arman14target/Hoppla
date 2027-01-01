const listeners = new Set<() => void>();

function emit(): void {
  listeners.forEach((listener) => listener());
}

export function subscribeWarmup(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function hasSeenWarmup(storageKey: string): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(storageKey) === "1";
  } catch {
    return false;
  }
}

export function getWarmupSeenSnapshot(storageKey: string): string {
  return hasSeenWarmup(storageKey) ? "1" : "0";
}

export function getWarmupSeenServerSnapshot(): string {
  // Assume not seen on SSR so first-play warm-up matches. Returning visitors skip after hydrate.
  return "0";
}

export function markWarmupSeen(storageKey: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(storageKey, "1");
  } catch {
    // private mode / blocked storage — ignore
  }
  emit();
}

export function clearWarmupSeen(storageKey: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(storageKey);
  } catch {
    // ignore
  }
  emit();
}
