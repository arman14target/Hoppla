import { Suspense } from "react";
import { StoryGame } from "@/components/StoryGame";
import type { Scene, StoryEnding } from "@/lib/types";
import cafeStoryData from "@/lib/data/cafe-story.json";
import cafeEndingData from "@/lib/data/cafe-ending.json";
import { versionedAsset } from "@/lib/asset-versions";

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

function applyAssetVersions(scenes: Scene[]): Scene[] {
  return scenes.map((scene) => ({
    ...scene,
    image: versionedAsset(scene.image),
    correctImage: scene.correctImage ? versionedAsset(scene.correctImage) : null,
    wrongImages: scene.wrongImages.map((img) =>
      img ? versionedAsset(img) : null
    ),
  }));
}

function applyEndingVersions(ending: StoryEnding): StoryEnding {
  return {
    ...ending,
    image: versionedAsset(ending.image),
  };
}

export default function ImCafePage() {
  const scenes = applyAssetVersions(cafeStoryData as Scene[]);
  const ending = applyEndingVersions(cafeEndingData as StoryEnding);

  return (
    <div data-app-shell>
      <Suspense fallback={<StoryLoader />}>
        <StoryGame scenes={scenes} storyTitle="Im Café" ending={ending} />
      </Suspense>
    </div>
  );
}
