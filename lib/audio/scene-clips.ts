import type { Scene } from "@/lib/types";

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
