import type { Scene, StoryEnding } from "@/lib/types";

export function sceneIntroQueue(scene: Scene) {
  return [
    { src: scene.narratorAudio, pauseAfterMs: 200 },
    { src: scene.lineAudio, pauseAfterMs: 0 },
  ];
}

export function scenePreloadPaths(scene: Scene): Array<string | null | undefined> {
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
