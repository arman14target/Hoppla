import { Suspense } from "react";
import { StoryGameClient } from "./StoryGameClient";
import type { Scene, StoryEnding, StoryWarmup } from "@/lib/types";
import { cafeStory } from "@/lib/data/cafe-story";
import cafeEndingData from "@/lib/data/cafe-ending.json";
import glossaryData from "@/lib/data/im-cafe/glossary.json";
import { versionedAsset } from "@/lib/asset-versions";
import { normalizeGlossary } from "@/lib/glossary/load-glossary";
import type { Glossary } from "@/lib/glossary/types";

export const metadata = {
  title: "Im Café – Hoppla German Stories",
  description: "Help Sago and Sagi order at a Munich café. Learn German greetings and basic phrases.",
};

function StoryLoader() {
  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      background: "#fff7ec",
      fontFamily: "var(--font-nunito), sans-serif",
    }}>
      <p style={{ fontSize: 18, fontWeight: 700, color: "#6c5140" }}>
        Loading story...
      </p>
    </div>
  );
}

function versionOptionalAudio(path: string | null | undefined): string | null | undefined {
  if (path == null) return path;
  return versionedAsset(path);
}

function applyAssetVersions(scenes: Scene[]): Scene[] {
  return scenes.map((scene) => ({
    ...scene,
    image: versionedAsset(scene.image),
    correctImage: scene.correctImage ? versionedAsset(scene.correctImage) : null,
    wrongImages: scene.wrongImages.map((img) =>
      img ? versionedAsset(img) : null
    ),
    narratorAudio: versionOptionalAudio(scene.narratorAudio),
    lineAudio: versionOptionalAudio(scene.lineAudio),
    options: scene.options.map((option) => ({
      ...option,
      audio: versionOptionalAudio(option.audio),
    })),
    feedback: scene.feedback.map((item) => ({
      ...item,
      audio: versionOptionalAudio(item.audio),
    })),
  }));
}

function applyEndingVersions(ending: StoryEnding): StoryEnding {
  return {
    ...ending,
    image: versionedAsset(ending.image),
    lines: ending.lines.map((line) => ({
      ...line,
      audio: versionOptionalAudio(line.audio),
    })),
  };
}

function applyGlossaryVersions(glossary: Glossary): Glossary {
  const next: Glossary = {};
  for (const [id, entry] of Object.entries(glossary)) {
    next[id] = {
      ...entry,
      audio: entry.audio ? versionedAsset(entry.audio) : entry.audio,
      image: entry.image ? versionedAsset(entry.image) : entry.image,
    };
  }
  return next;
}

export default function ImCafePage() {
  const scenes = applyAssetVersions(cafeStory.scenes);
  const ending = applyEndingVersions(cafeEndingData as StoryEnding);
  const glossary = applyGlossaryVersions(normalizeGlossary(glossaryData));
  const warmup: StoryWarmup | undefined = cafeStory.warmup;

  return (
    <div data-app-shell>
      <Suspense fallback={<StoryLoader />}>
        <StoryGameClient
          scenes={scenes}
          storyTitle="Im Café"
          ending={ending}
          glossary={glossary}
          warmup={warmup}
        />
      </Suspense>
    </div>
  );
}
