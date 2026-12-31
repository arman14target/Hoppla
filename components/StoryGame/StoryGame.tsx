"use client";

import { useState, useCallback, useMemo, useSyncExternalStore, useEffect } from "react";
import type { Scene, ShuffledOption } from "@/lib/types";
import { withBasePath } from "@/lib/public-asset";
import { StoryHeader } from "@/components/StoryHeader";
import { SceneImage } from "@/components/SceneImage";
import { SpeechBubble } from "@/components/SpeechBubble";
import { AnswerOptions } from "@/components/AnswerOptions";
import { FeedbackBar } from "@/components/FeedbackBar";
import { OutOfHeartsModal } from "@/components/OutOfHeartsModal";
import { StoryComplete } from "@/components/StoryComplete";
import styles from "./StoryGame.module.scss";

type GameState = "playing" | "correct" | "wrong" | "complete";

type StoryGameProps = {
  scenes: Scene[];
  storyTitle: string;
};

function shuffleArray<T>(arr: T[]): T[] {
  const result = [...arr];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function createShuffledOptions(scene: Scene): ShuffledOption[] {
  const indexed = scene.options.map((text, originalIndex) => ({
    text,
    originalIndex,
  }));
  return shuffleArray(indexed);
}

function subscribeToMotion(cb: () => void): () => void {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

function getMotionSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getMotionServerSnapshot(): boolean {
  return false;
}

function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribeToMotion, getMotionSnapshot, getMotionServerSnapshot);
}

type ShuffleCache = {
  map: Record<number, ShuffledOption[]>;
  version: number;
};

function preloadImages(images: string[], onAllLoaded: () => void): () => void {
  if (images.length === 0) {
    onAllLoaded();
    return () => {};
  }

  let cancelled = false;
  let loaded = 0;

  images.forEach((src) => {
    const img = new window.Image();
    img.onload = img.onerror = () => {
      loaded++;
      if (!cancelled && loaded === images.length) {
        onAllLoaded();
      }
    };
    img.src = withBasePath(src);
  });

  return () => {
    cancelled = true;
  };
}

export function StoryGame({ scenes, storyTitle }: StoryGameProps) {
  const totalHearts = scenes.length * 2;
  const [sceneIndex, setSceneIndex] = useState(0);
  const [hearts, setHearts] = useState(totalHearts);
  const [gameState, setGameState] = useState<GameState>("playing");
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [shuffleCache, setShuffleCache] = useState<ShuffleCache>(() => ({
    map: {},
    version: 0,
  }));
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [heartJustLost, setHeartJustLost] = useState(false);
  const reducedMotion = useReducedMotion();

  const scene = scenes[sceneIndex];
  const nextScene = sceneIndex < scenes.length - 1 ? scenes[sceneIndex + 1] : null;
  // Progress advances on Continue / story end — not while correct feedback is showing.
  const completedScenes = gameState === "complete" ? scenes.length : sceneIndex;

  useEffect(() => {
    const imgs: string[] = [];
    if (scene.correctImage) imgs.push(scene.correctImage);
    scene.wrongImages.forEach((img) => {
      if (img) imgs.push(img);
    });
    if (nextScene) {
      imgs.push(nextScene.image);
      if (nextScene.correctImage) imgs.push(nextScene.correctImage);
      nextScene.wrongImages.forEach((img) => {
        if (img) imgs.push(img);
      });
    }
    return preloadImages(imgs, () => {});
  }, [scene, nextScene]);

  useEffect(() => {
    if (!heartJustLost) return;
    const timeout = window.setTimeout(
      () => setHeartJustLost(false),
      reducedMotion ? 0 : 400
    );
    return () => window.clearTimeout(timeout);
  }, [heartJustLost, reducedMotion]);

  const shuffledOptions = useMemo(() => {
    if (sceneIndex in shuffleCache.map) {
      return shuffleCache.map[sceneIndex];
    }
    return createShuffledOptions(scene);
  }, [sceneIndex, scene, shuffleCache]);

  const ensureShuffled = useCallback(() => {
    if (!(sceneIndex in shuffleCache.map)) {
      setShuffleCache((prev) => ({
        ...prev,
        map: { ...prev.map, [sceneIndex]: shuffledOptions },
      }));
    }
  }, [sceneIndex, shuffleCache.map, shuffledOptions]);

  const currentImage = useMemo(() => {
    if (gameState === "correct" && scene.correctImage) {
      return scene.correctImage;
    }
    if (gameState === "wrong" && selectedIndex !== null) {
      const originalIdx = shuffledOptions[selectedIndex].originalIndex;
      const wrongImg = scene.wrongImages[originalIdx];
      if (wrongImg) return wrongImg;
    }
    return scene.image;
  }, [gameState, selectedIndex, shuffledOptions, scene]);

  const handleAnswer = useCallback(
    (displayIndex: number) => {
      if (isLocked || gameState !== "playing") return;

      ensureShuffled();
      setIsLocked(true);
      setSelectedIndex(displayIndex);

      const originalIndex = shuffledOptions[displayIndex].originalIndex;
      const isCorrect = originalIndex === scene.correctIndex;

      if (isCorrect) {
        setGameState("correct");
      } else {
        const newHearts = hearts - 1;
        setHearts(newHearts);
        setHeartJustLost(true);
        setGameState("wrong");

        if (newHearts <= 0) {
          setTimeout(() => setShowModal(true), reducedMotion ? 50 : 300);
        }
      }
    },
    [isLocked, gameState, shuffledOptions, scene.correctIndex, hearts, reducedMotion, ensureShuffled]
  );

  const handleContinue = useCallback(() => {
    if (sceneIndex < scenes.length - 1) {
      setIsTransitioning(true);
      
      const nextS = scenes[sceneIndex + 1];
      const imgToPreload = nextS.image;
      
      const proceed = () => {
        setSceneIndex((prev) => prev + 1);
        setGameState("playing");
        setSelectedIndex(null);
        setShowHint(false);
        setIsLocked(false);
        setIsTransitioning(false);
      };

      const img = new window.Image();
      img.onload = proceed;
      img.onerror = proceed;
      img.src = withBasePath(imgToPreload);
      
      setTimeout(() => {
        if (isTransitioning) proceed();
      }, 2000);
    } else {
      setGameState("complete");
    }
  }, [sceneIndex, scenes, isTransitioning]);

  const handleTryAgain = useCallback(() => {
    setGameState("playing");
    setSelectedIndex(null);
    setIsLocked(false);
  }, []);

  const handleRestart = useCallback(() => {
    setSceneIndex(0);
    setHearts(totalHearts);
    setGameState("playing");
    setSelectedIndex(null);
    setShowHint(false);
    setShowModal(false);
    setIsLocked(false);
    setHeartJustLost(false);
    setIsTransitioning(false);
    setShuffleCache({ map: {}, version: Date.now() });
  }, [totalHearts]);

  const selectedFeedback = useMemo(() => {
    if (selectedIndex === null) return null;
    const originalIdx = shuffledOptions[selectedIndex].originalIndex;
    return scene.feedback[originalIdx];
  }, [selectedIndex, shuffledOptions, scene.feedback]);

  const overlayAltText = useMemo(() => {
    if (gameState === "correct") {
      return scene.feedback[scene.correctIndex]?.text || scene.description;
    }
    return selectedFeedback?.text;
  }, [gameState, scene, selectedFeedback]);

  const correctOption = scene.options[scene.correctIndex];

  const header = (
    <StoryHeader
      storyTitle={storyTitle}
      completedScenes={completedScenes}
      totalScenes={scenes.length}
      hearts={hearts}
      totalHearts={totalHearts}
      heartJustLost={heartJustLost}
    />
  );

  if (gameState === "complete") {
    return (
      <div className={styles.container}>
        {header}
        <StoryComplete onPlayAgain={handleRestart} />
      </div>
    );
  }

  return (
    <div className={styles.container}>
      {header}

      <main className={styles.main}>
        <div className={styles.sceneColumn}>
          <SceneImage
            mainImage={scene.image}
            currentImage={currentImage}
            altText={scene.description}
            overlayAltText={overlayAltText}
            isWrong={gameState === "wrong"}
            isCorrect={gameState === "correct"}
            reducedMotion={reducedMotion}
            allWrongImages={scene.wrongImages}
            correctImage={scene.correctImage}
            nextSceneMainImage={nextScene?.image}
            nextSceneCorrectImage={nextScene?.correctImage}
          />
          <div className={styles.mobilePrompt}>
            <div className={styles.mobileNarration}>{scene.description}</div>
            <SpeechBubble
              speaker={scene.speaker}
              germanLine={scene.germanLine}
              englishHint={scene.englishHint}
              showHint={showHint}
              onToggleHint={() => setShowHint(!showHint)}
              isMobile
            />
          </div>
        </div>

        <div className={styles.panel}>
          <div className={styles.desktopIntro}>
            <div className={styles.chapter}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" />
                <circle cx="12" cy="10" r="2.5" />
              </svg>
              <span>Munich · Scene {sceneIndex + 1} of {scenes.length}</span>
            </div>
            <h1 className={styles.narration}>{scene.description}</h1>
            <SpeechBubble
              speaker={scene.speaker}
              germanLine={scene.germanLine}
              englishHint={scene.englishHint}
              showHint={showHint}
              onToggleHint={() => setShowHint(!showHint)}
            />
          </div>

          <div className={styles.answers}>
            {scene.task && <p className={styles.task}>{scene.task}</p>}
            <AnswerOptions
              options={shuffledOptions}
              selectedIndex={selectedIndex}
              gameState={gameState}
              onSelect={handleAnswer}
            />
          </div>

          <FeedbackBar
            gameState={gameState}
            feedback={selectedFeedback}
            correctOption={correctOption}
            heartsRemaining={hearts}
            onContinue={handleContinue}
            onTryAgain={handleTryAgain}
            isLoading={isTransitioning}
          />
        </div>
      </main>

      {showModal && (
        <OutOfHeartsModal
          totalHearts={totalHearts}
          onRestart={handleRestart}
        />
      )}
    </div>
  );
}
