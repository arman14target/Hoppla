import type { Scene, StoryEnding } from "@/lib/types";
import {
  getHeartCountFromScenes,
  getMainSceneCount,
} from "@/lib/story-progress";
import { cafeScenes } from "./cafe-story";
import cafeEndingData from "./cafe-ending.json";

export type StoryStatus = "available" | "comingSoon";

export type StoryMeta = {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  level: string;
  thumbnail: string;
  status: StoryStatus;
  estimatedMinutes: number;
  description: string;
  scenes: Scene[];
  ending?: StoryEnding;
};

export const stories: StoryMeta[] = [
  {
    id: "im-cafe",
    slug: "im-cafe",
    title: "Im Café",
    subtitle: "At the café",
    level: "A1",
    thumbnail: "/thumbnails/thumb-im-cafe-4x3.png",
    status: "available",
    estimatedMinutes: 5,
    description: "Join Sago and Sagi for their first coffee in Munich. Help them order, chat and pay.",
    scenes: cafeScenes,
    ending: cafeEndingData as StoryEnding,
  },
  {
    id: "in-der-u-bahn",
    slug: "in-der-u-bahn",
    title: "In der U-Bahn",
    subtitle: "On the U-Bahn",
    level: "A1",
    thumbnail: "/thumbnails/thumb-coming-soon-4x3.png",
    status: "comingSoon",
    estimatedMinutes: 5,
    description: "A new adventure with Sago and Sagi.",
    scenes: [],
  },
];

export function getStoryBySlug(slug: string): StoryMeta | undefined {
  return stories.find((s) => s.slug === slug);
}

export function getSceneCount(story: StoryMeta): number {
  return getMainSceneCount(story.scenes);
}

export function getHeartCount(story: StoryMeta): number {
  return getHeartCountFromScenes(story.scenes);
}
