import type { Scene, StoryEnding } from "@/lib/types";
import { isTapObjectsScene } from "@/lib/types";

export function sceneIntroQueue(scene: Scene) {
  if (isTapObjectsScene(scene)) {
    const intro = (scene.intro ?? []).map((line, index, arr) => ({
      src: line.audio,
      pauseAfterMs: index < arr.length - 1 || scene.lineAudio ? 200 : 0,
    }));
    return [...intro, { src: scene.lineAudio, pauseAfterMs: 0 }];
  }

  return [
    { src: scene.narratorAudio, pauseAfterMs: 200 },
    { src: scene.lineAudio, pauseAfterMs: 0 },
  ];
}

export function scenePreloadPaths(scene: Scene): Array<string | null | undefined> {
  if (isTapObjectsScene(scene)) {
    return [
      scene.narratorAudio,
      scene.lineAudio,
      ...(scene.intro ?? []).map((line) => line.audio),
      ...scene.hotspots.map((hotspot) => hotspot.audio),
    ];
  }

  return [
    scene.narratorAudio,
    scene.lineAudio,
    ...scene.options.map((option) => option.audio),
    ...scene.feedback.map((item) => item.audio),
  ];
}

export function endingAudioQueue(ending: StoryEnding) {
  return ending.lines.map((line, index) => ({
    src: line.audio,
    pauseAfterMs: index < ending.lines.length - 1 ? 200 : 0,
  }));
}

export function endingPreloadPaths(ending: StoryEnding): Array<string | null | undefined> {
  return ending.lines.map((line) => line.audio);
}
