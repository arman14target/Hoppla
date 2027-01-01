"use client";

import { useState, useCallback, useMemo, useSyncExternalStore, useEffect, useRef } from "react";
import type { Scene, ShuffledOption, StoryEnding as StoryEndingData } from "@/lib/types";
import { withBasePath } from "@/lib/public-asset";
import { audioController } from "@/lib/audio/controller";
import {
  endingPreloadPaths,
  sceneIntroQueue,
  scenePreloadPaths,
} from "@/lib/audio/scene-clips";
import {
  getMuteServerSnapshot,
  getMuteSnapshot,
  subscribeMute,
} from "@/lib/audio/mute-store";
import { StoryHeader } from "@/components/StoryHeader";
import { SceneImage } from "@/components/SceneImage";
import { SpeechBubble } from "@/components/SpeechBubble";
import { AnswerOptions } from "@/components/AnswerOptions";
import { FeedbackBar } from "@/components/FeedbackBar";
import { OutOfHeartsModal } from "@/components/OutOfHeartsModal";
import { StoryComplete } from "@/components/StoryComplete";
import { StoryEnding } from "@/components/StoryEnding";
import styles from "./StoryGame.module.scss";

type GameState = "playing" | "correct" | "wrong" | "complete";

type StoryGameProps = {
  scenes: Scene[];
  storyTitle: string;
  ending?: StoryEndingData;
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
  const indexed = scene.options.map((option, originalIndex) => ({
    ...option,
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

function subscribeAudio(cb: () => void): () => void {
  return audioController.subscribe(cb);
}

function getAudioSnapshot(): string {
  return `${audioController.isUnlocked() ? "1" : "0"}:${audioController.wasPlayBlocked() ? "1" : "0"}`;
}

function getAudioServerSnapshot(): string {
  return "0:0";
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

export function StoryGame({ scenes, storyTitle, ending }: StoryGameProps) {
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
  const introPlayedRef = useRef<number | null>(null);
  const reducedMotion = useReducedMotion();
  const muted = useSyncExternalStore(subscribeMute, getMuteSnapshot, getMuteServerSnapshot);
  const audioState = useSyncExternalStore(subscribeAudio, getAudioSnapshot, getAudioServerSnapshot);
  const audioUnlocked = audioState.startsWith("1");
  const playBlocked = audioState.endsWith("1");

  const scene = scenes[sceneIndex];
  const nextScene = sceneIndex < scenes.length - 1 ? scenes[sceneIndex + 1] : null;
  // Progress advances on Continue / story end — not while correct feedback is showing.
  const completedScenes = gameState === "complete" ? scenes.length : sceneIndex;
  const isLastScene = sceneIndex === scenes.length - 1;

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
    if (isLastScene && ending?.image) {
      imgs.push(ending.image);
    }
    return preloadImages(imgs, () => {});
  }, [scene, nextScene, isLastScene, ending]);

  useEffect(() => {
    if (!muted) {
      const paths = [...scenePreloadPaths(scene)];
      if (isLastScene && ending) {
        paths.push(...endingPreloadPaths(ending));
      }
      audioController.preload(paths);
    }
  }, [scene, muted, isLastScene, ending]);

  useEffect(() => {
    if (gameState !== "playing" || muted) return;
    if (introPlayedRef.current === sceneIndex) return;

    if (audioUnlocked && !playBlocked) {
      introPlayedRef.current = sceneIndex;
      audioController.playQueue(sceneIntroQueue(scene));
    }
  }, [scene, sceneIndex, gameState, muted, audioUnlocked, playBlocked]);

  useEffect(() => {
    if (!heartJustLost) return;
    const timeout = window.setTimeout(
      () => setHeartJustLost(false),
      reducedMotion ? 0 : 400
    );
    return () => window.clearTimeout(timeout);
  }, [heartJustLost, reducedMotion]);

  useEffect(() => {
    const stopAudio = () => audioController.stop();
    window.addEventListener("popstate", stopAudio);
    return () => {
      window.removeEventListener("popstate", stopAudio);
      audioController.stop();
    };
  }, []);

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
      introPlayedRef.current = sceneIndex;

      const option = shuffledOptions[displayIndex];
      const originalIndex = option.originalIndex;
      const isCorrect = originalIndex === scene.correctIndex;
      const reply = scene.feedback[originalIndex]?.audio;

      if (!audioController.isUnlocked()) {
        audioController.unlock();
      }
      audioController.playQueue([
        { src: option.audio, pauseAfterMs: 0 },
        { src: reply, pauseAfterMs: 0 },
      ]);

      if (isCorrect) {
        setGameState("correct");
      } else {
        const newHearts = hearts - 1;
        setHearts(newHearts);
        setHeartJustLost(true);
        setGameState("wrong");

        if (newHearts <= 0) {
          audioController.stop();
          setTimeout(() => setShowModal(true), reducedMotion ? 50 : 300);
        }
      }
    },
    [isLocked, gameState, shuffledOptions, scene, hearts, reducedMotion, ensureShuffled, sceneIndex]
  );

  const handlePreview = useCallback(
    (displayIndex: number) => {
      if (gameState !== "playing" || muted) return;
      if (!audioController.isUnlocked()) {
        audioController.unlock();
      }
      const option = shuffledOptions[displayIndex];
      audioController.playOne(option.audio);
      introPlayedRef.current = sceneIndex;
    },
    [gameState, muted, shuffledOptions, sceneIndex]
  );

  const handleReplay = useCallback(() => {
    if (muted || showModal) return;
    if (!audioController.isUnlocked()) {
      audioController.unlock();
    }
    audioController.playOne(scene.lineAudio);
    introPlayedRef.current = sceneIndex;
  }, [muted, showModal, scene.lineAudio, sceneIndex]);

  const handleTapToStart = useCallback(() => {
    audioController.unlock();
    audioController.playQueue(sceneIntroQueue(scene));
    introPlayedRef.current = sceneIndex;
  }, [scene, sceneIndex]);

  const handleContinue = useCallback(() => {
    audioController.stop();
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
    audioController.stop();
    setGameState("playing");
    setSelectedIndex(null);
    setIsLocked(false);
  }, []);

  const handleRestart = useCallback(() => {
    audioController.stop();
    setSceneIndex(0);
    setHearts(totalHearts);
    setGameState("playing");
    setSelectedIndex(null);
    setShowHint(false);
    setShowModal(false);
    setIsLocked(false);
    setHeartJustLost(false);
    setIsTransitioning(false);
    introPlayedRef.current = null;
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

  const correctOption = scene.options[scene.correctIndex].text;
  const showTapToStart =
    gameState === "playing" && !muted && (!audioUnlocked || playBlocked);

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
        {ending ? (
          <StoryEnding ending={ending} onPlayAgain={handleRestart} />
        ) : (
          <StoryComplete onPlayAgain={handleRestart} />
        )}
      </div>
    );
  }

  const focusX = scene.focus?.x ?? 50;
  const focusY = scene.focus?.y ?? 45;

  const speechProps = {
    speaker: scene.speaker,
    germanLine: scene.germanLine,
    englishHint: scene.englishHint,
    showHint,
    onToggleHint: () => setShowHint(!showHint),
    lineAudio: scene.lineAudio,
    muted,
    replayDisabled: showModal,
    onReplay: handleReplay,
  };

  return (
    <div className={`${styles.container} ${styles.locked}`} data-story-locked>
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
            focusX={focusX}
            focusY={focusY}
          />
          <div className={styles.mobilePrompt}>
            <SpeechBubble {...speechProps} isMobile />
            {scene.task ? <p className={styles.mobileTask}>{scene.task}</p> : null}
            {showTapToStart && (
              <button type="button" className={styles.tapToStart} onClick={handleTapToStart}>
                Tap to start
              </button>
            )}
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
            <SpeechBubble {...speechProps} />
            {showTapToStart && (
              <button type="button" className={styles.tapToStart} onClick={handleTapToStart}>
                Tap to start
              </button>
            )}
          </div>

          <div className={styles.answers}>
            {scene.task && <p className={styles.task}>{scene.task}</p>}
            <AnswerOptions
              options={shuffledOptions}
              selectedIndex={selectedIndex}
              gameState={gameState}
              muted={muted}
              onSelect={handleAnswer}
              onPreview={handlePreview}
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
            bonusPhrase={
              gameState === "correct" ? scene.bonusPhrase ?? null : null
            }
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
