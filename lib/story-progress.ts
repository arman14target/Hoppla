import type { Scene } from "@/lib/types";
import { isTapObjectsScene } from "@/lib/types";

/** Main scenes shown on the menu (excludes child steps like 5b). */
export function getMainScenes(scenes: Scene[]): Scene[] {
  return scenes.filter((scene) => !scene.parentSceneId);
}

export function getMainSceneCount(scenes: Scene[]): number {
  return getMainScenes(scenes).length;
}

/** Hearts come from every playable step, including child mini-games. */
export function getHeartCountFromScenes(scenes: Scene[]): number {
  return scenes.length * 2;
}

/**
 * Progress units where a parent+child pair (e.g. scene 5 + 5b) shares one main slot.
 * Completing the parent alone advances 0.5; finishing the child fills the rest.
 */
export function getProgressUnits(
  scenes: Scene[],
  sceneIndex: number,
  complete: boolean
): { completed: number; total: number } {
  const total = getMainSceneCount(scenes);
  if (complete) {
    return { completed: total, total };
  }

  let completed = 0;
  for (let i = 0; i < sceneIndex && i < scenes.length; i += 1) {
    const scene = scenes[i];
    const next = scenes[i + 1];
    if (scene.parentSceneId) {
      completed += 0.5;
    } else if (next?.parentSceneId === scene.id) {
      completed += 0.5;
    } else {
      completed += 1;
    }
  }

  return { completed, total: total <= 0 ? 1 : total };
}

export function getSceneLabel(scenes: Scene[], sceneIndex: number): string {
  const scene = scenes[sceneIndex];
  if (!scene) return "";
  const mainScenes = getMainScenes(scenes);
  const total = mainScenes.length || scenes.length;

  if (scene.parentSceneId) {
    const parentIndex = mainScenes.findIndex((item) => item.id === scene.parentSceneId);
    const parentNumber = parentIndex >= 0 ? parentIndex + 1 : sceneIndex + 1;
    return `Scene ${parentNumber}b of ${total}`;
  }

  const mainIndex = mainScenes.findIndex((item) => item.id === scene.id);
  const number = mainIndex >= 0 ? mainIndex + 1 : sceneIndex + 1;
  return `Scene ${number} of ${total}`;
}

export function validateTapObjectsScene(scene: Scene): string[] {
  if (!isTapObjectsScene(scene)) return [];
  const warnings: string[] = [];
  const ids = new Set<string>();
  let correctCount = 0;

  scene.hotspots.forEach((hotspot, index) => {
    if (ids.has(hotspot.id)) {
      warnings.push(`Duplicate hotspot id "${hotspot.id}" in ${scene.id}`);
    }
    ids.add(hotspot.id);
    if (hotspot.correct) correctCount += 1;

    const bounds = [hotspot.x, hotspot.y, hotspot.w, hotspot.h];
    if (bounds.some((value) => value < 0 || value > 100)) {
      warnings.push(`Hotspot ${hotspot.id} in ${scene.id} has out-of-range bounds`);
    }
    if (hotspot.x + hotspot.w > 100.5 || hotspot.y + hotspot.h > 100.5) {
      warnings.push(`Hotspot ${hotspot.id} in ${scene.id} extends past 100%`);
    }

    for (let other = index + 1; other < scene.hotspots.length; other += 1) {
      const b = scene.hotspots[other];
      const overlap =
        hotspot.x < b.x + b.w &&
        hotspot.x + hotspot.w > b.x &&
        hotspot.y < b.y + b.h &&
        hotspot.y + hotspot.h > b.y;
      if (overlap) {
        warnings.push(`Hotspots ${hotspot.id} and ${b.id} overlap in ${scene.id}`);
      }
    }
  });

  if (correctCount !== 1) {
    warnings.push(`${scene.id} must have exactly one correct hotspot (found ${correctCount})`);
  }

  return warnings;
}
