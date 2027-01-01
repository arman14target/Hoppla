import type { CafeStoryData, Scene, StoryWarmup } from "@/lib/types";
import raw from "./cafe-story.json";

function isSceneArray(value: unknown): value is Scene[] {
  return Array.isArray(value);
}

/** Support legacy scene-array JSON and the mechanics story object. */
export function parseCafeStory(data: unknown): CafeStoryData {
  if (isSceneArray(data)) {
    return { scenes: data };
  }
  if (data && typeof data === "object" && Array.isArray((data as CafeStoryData).scenes)) {
    const story = data as CafeStoryData;
    return {
      glossary: story.glossary,
      warmup: story.warmup,
      scenes: story.scenes,
    };
  }
  return { scenes: [] };
}

const parsed = parseCafeStory(raw);

export const cafeStory: CafeStoryData = parsed;
export const cafeScenes: Scene[] = parsed.scenes;
export const cafeWarmup: StoryWarmup | undefined = parsed.warmup;
export const cafeGlossaryPath: string | undefined = parsed.glossary;
