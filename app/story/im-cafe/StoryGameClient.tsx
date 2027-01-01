"use client";

import { StoryGame } from "@/components/StoryGame";
import type { Scene, StoryEnding, StoryWarmup } from "@/lib/types";
import type { Glossary } from "@/lib/glossary/types";

type StoryGameClientProps = {
  scenes: Scene[];
  storyTitle: string;
  ending: StoryEnding;
  glossary: Glossary;
  warmup?: StoryWarmup;
};

export function StoryGameClient({
  scenes,
  storyTitle,
  ending,
  glossary,
  warmup,
}: StoryGameClientProps) {
  return (
    <StoryGame
      scenes={scenes}
      storyTitle={storyTitle}
      ending={ending}
      glossary={glossary}
      warmup={warmup}
    />
  );
}
