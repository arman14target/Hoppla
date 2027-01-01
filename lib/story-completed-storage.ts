const listeners = new Set<() => void>();

function emit(): void {
  listeners.forEach((listener) => listener());
}

export function subscribeStoryCompleted(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function hasCompletedStory(storageKey: string): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(storageKey) === "1";
  } catch {
    return false;
  }
}

export function getStoryCompletedSnapshot(storageKey: string): string {
  return hasCompletedStory(storageKey) ? "1" : "0";
}

export function getStoryCompletedServerSnapshot(): string {
  return "0";
}

export function markStoryCompleted(storageKey: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(storageKey, "1");
  } catch {
    // private mode / blocked storage — ignore
  }
  emit();
}
