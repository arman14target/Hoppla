"use client";

import {
  useState,
  useCallback,
  useMemo,
  useSyncExternalStore,
  useEffect,
  useRef,
} from "react";
import { useRouter } from "next/navigation";
import type {
  ChoiceScene,
  Hotspot,
  Scene,
  SceneFeedback,
  ShuffledOption,
  StoryEnding as StoryEndingData,
  StoryWarmup,
} from "@/lib/types";
import {
  isChoiceScene,
  isPlayableAudio,
  isTapObjectsScene,
} from "@/lib/types";
import type { Glossary } from "@/lib/glossary/types";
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
import { imCafeMechanics } from "@/lib/data/im-cafe-mechanics";
import {
  getWarmupSeenServerSnapshot,
  getWarmupSeenSnapshot,
  markWarmupSeen,
  subscribeWarmup,
} from "@/lib/warmup-storage";
import {
  getStoryCompletedServerSnapshot,
  getStoryCompletedSnapshot,
  markStoryCompleted,
  subscribeStoryCompleted,
} from "@/lib/story-completed-storage";
import {
  getHeartCountFromScenes,
  getProgressUnits,
  getSceneLabel,
} from "@/lib/story-progress";
import { StoryHeader } from "@/components/StoryHeader";
import { SceneImage } from "@/components/SceneImage";
import { SpeechBubble } from "@/components/SpeechBubble";
import { AnswerOptions } from "@/components/AnswerOptions";
import { FeedbackBar } from "@/components/FeedbackBar";
import { OutOfHeartsModal } from "@/components/OutOfHeartsModal";
import { StoryComplete } from "@/components/StoryComplete";
import { StoryEnding } from "@/components/StoryEnding";
import { WordWarmup, buildWarmupWords } from "@/components/WordWarmup";
import { HotspotLayer } from "@/components/HotspotLayer";
import styles from "./StoryGame.module.scss";

type GameState = "playing" | "correct" | "wrong" | "complete";
type Screen = "warmup" | "story";

type StoryGameProps = {
  scenes: Scene[];
  storyTitle: string;
  ending?: StoryEndingData;
  glossary?: Glossary;
  warmup?: StoryWarmup;
  forceWarmup?: boolean;
  storySlug?: string;
};

function shuffleArray<T>(arr: T[]): T[] {
  const result = [...arr];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function createShuffledOptions(scene: ChoiceScene): ShuffledOption[] {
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

function pickHintRemovals(
  scene: ChoiceScene,
  shuffled: ShuffledOption[],
  configuredIds?: string[]
): string[] {
  const wrong = shuffled.filter((option) => option.originalIndex !== scene.correctIndex);
  if (configuredIds && configuredIds.length > 0) {
    const present = configuredIds.filter((id) =>
      wrong.some((option) => option.id === id)
    );
    if (present.length >= 2) return present.slice(0, 2);
    if (present.length === 1) {
      const extra = wrong.find((option) => option.id !== present[0]);
      return extra ? [present[0], extra.id] : present;
    }
  }
  return wrong.slice(0, 2).map((option) => option.id);
}

function sceneWrongImages(scene: Scene): (string | null)[] {
  if (isChoiceScene(scene)) return scene.wrongImages;
  if (isTapObjectsScene(scene)) {
    return scene.hotspots.map((hotspot) => hotspot.reactionImage ?? null);
  }
  return [];
}

function hotspotLabelText(hotspot: Hotspot): string {
  const base = `${hotspot.label.de} – ${hotspot.label.en}`;
  return hotspot.feedbackText ? `${base}; ${hotspot.feedbackText}` : base;
}

export function StoryGame({
  scenes,
  storyTitle,
  ending,
  glossary = {},
  warmup,
  forceWarmup = false,
  storySlug = "im-cafe",
}: StoryGameProps) {
  const router = useRouter();
  const totalHearts = getHeartCountFromScenes(scenes);
  const warmupStorageKey = imCafeMechanics.storageKey;
  const completedStorageKey = imCafeMechanics.completedStorageKey;
  const warmupEnabled = Boolean(warmup?.words?.length);
  const warmupSkippable = warmup?.skippable !== false;
  const persistedWarmupSeen =
    useSyncExternalStore(
      subscribeWarmup,
      () => getWarmupSeenSnapshot(warmupStorageKey),
      getWarmupSeenServerSnapshot
    ) === "1";
  const persistedStoryCompleted =
    useSyncExternalStore(
      subscribeStoryCompleted,
      () => getStoryCompletedSnapshot(completedStorageKey),
      getStoryCompletedServerSnapshot
    ) === "1";
  const [sessionWarmupDone, setSessionWarmupDone] = useState(false);
  const [practiceMode, setPracticeMode] = useState(forceWarmup);
  const [audioOnlyMode] = useState(persistedStoryCompleted);
  if (forceWarmup && !practiceMode && !sessionWarmupDone) {
    setPracticeMode(true);
  }
  const screen: Screen =
    warmupEnabled &&
    (practiceMode || (!persistedWarmupSeen && !sessionWarmupDone))
      ? "warmup"
      : "story";
  const [sceneIndex, setSceneIndex] = useState(0);
  const [hearts, setHearts] = useState(totalHearts);
  const [gameState, setGameState] = useState<GameState>("playing");
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [selectedHotspotId, setSelectedHotspotId] = useState<string | null>(null);
  const [cutoutSlideDone, setCutoutSlideDone] = useState(true);
  const [disabledHotspotIds, setDisabledHotspotIds] = useState<Record<string, string[]>>({});
  const [hotspotPulseDone, setHotspotPulseDone] = useState<Record<string, true>>({});
  const [textRevealedByScene, setTextRevealedByScene] = useState<Record<string, true>>({});
  const [showHint, setShowHint] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [shuffleCache, setShuffleCache] = useState<ShuffleCache>(() => ({
    map: {},
    version: 0,
  }));
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [heartJustLost, setHeartJustLost] = useState(false);
  const [hintUsedByScene, setHintUsedByScene] = useState<Record<string, true>>({});
  const [removedByScene, setRemovedByScene] = useState<Record<string, string[]>>({});
  const [lookedUpWords, setLookedUpWords] = useState<Set<string>>(() => new Set());
  const introPlayedRef = useRef<number | null>(null);
  const reducedMotion = useReducedMotion();
  const muted = useSyncExternalStore(subscribeMute, getMuteSnapshot, getMuteServerSnapshot);
  const audioState = useSyncExternalStore(subscribeAudio, getAudioSnapshot, getAudioServerSnapshot);
  const audioUnlocked = audioState.startsWith("1");
  const playBlocked = audioState.endsWith("1");

  const scene = scenes[sceneIndex];
  const nextScene = sceneIndex < scenes.length - 1 ? scenes[sceneIndex + 1] : null;
  const isLastScene = sceneIndex === scenes.length - 1;
  const tapScene = isTapObjectsScene(scene) ? scene : null;
  const choiceScene = isChoiceScene(scene) ? scene : null;
  const progress = getProgressUnits(scenes, sceneIndex, gameState === "complete");

  const warmupWords = useMemo(
    () => buildWarmupWords(glossary, warmup?.words ?? []),
    [glossary, warmup]
  );

  useEffect(() => {
    const imgs: string[] = [];
    if (scene.correctImage) imgs.push(scene.correctImage);
    sceneWrongImages(scene).forEach((img) => {
      if (img) imgs.push(img);
    });
    if (isTapObjectsScene(scene)) {
      scene.hotspots.forEach((hotspot) => {
        if (hotspot.cutout) imgs.push(hotspot.cutout);
      });
    }
    if (nextScene) {
      imgs.push(nextScene.image);
      if (nextScene.correctImage) imgs.push(nextScene.correctImage);
      sceneWrongImages(nextScene).forEach((img) => {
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
      paths.push(imCafeMechanics.assets.sagiPsst);
      audioController.preload(paths);
    }
  }, [scene, muted, isLastScene, ending]);

  useEffect(() => {
    if (screen !== "story") return;
    if (gameState !== "playing" || muted) return;
    if (introPlayedRef.current === sceneIndex) return;

    if (audioUnlocked && !playBlocked) {
      introPlayedRef.current = sceneIndex;
      audioController.playQueue(sceneIntroQueue(scene));
    }
  }, [scene, sceneIndex, gameState, muted, audioUnlocked, playBlocked, screen]);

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

  useEffect(() => {
    if (!tapScene || hotspotPulseDone[tapScene.id] || reducedMotion) return;
    const timeout = window.setTimeout(() => {
      setHotspotPulseDone((prev) => ({ ...prev, [tapScene.id]: true }));
    }, 1800);
    return () => window.clearTimeout(timeout);
  }, [tapScene, hotspotPulseDone, reducedMotion]);

  const listeningMode = Boolean(
    tapScene?.replay?.audioOnly &&
      audioOnlyMode &&
      !textRevealedByScene[scene.id]
  );

  const needsAudioFallback =
    Boolean(tapScene && audioOnlyMode) &&
    (muted || playBlocked || !isPlayableAudio(tapScene?.lineAudio));
  if (
    tapScene &&
    needsAudioFallback &&
    !textRevealedByScene[tapScene.id]
  ) {
    setTextRevealedByScene((prev) => ({ ...prev, [tapScene.id]: true }));
  }

  const shuffledOptions = useMemo(() => {
    if (!choiceScene) return [] as ShuffledOption[];
    if (sceneIndex in shuffleCache.map) {
      return shuffleCache.map[sceneIndex];
    }
    return createShuffledOptions(choiceScene);
  }, [sceneIndex, choiceScene, shuffleCache]);

  const ensureShuffled = useCallback(() => {
    if (!choiceScene) return;
    if (!(sceneIndex in shuffleCache.map)) {
      setShuffleCache((prev) => ({
        ...prev,
        map: { ...prev.map, [sceneIndex]: shuffledOptions },
      }));
    }
  }, [choiceScene, sceneIndex, shuffleCache.map, shuffledOptions]);

  const selectedHotspot = useMemo(() => {
    if (!tapScene || !selectedHotspotId) return null;
    return tapScene.hotspots.find((hotspot) => hotspot.id === selectedHotspotId) ?? null;
  }, [tapScene, selectedHotspotId]);

  const currentImage = useMemo(() => {
    if (tapScene) {
      if (gameState === "correct") {
        const hasCutout =
          Boolean(selectedHotspot?.cutout) && !reducedMotion && !cutoutSlideDone;
        if (hasCutout) return tapScene.image;
        return (
          selectedHotspot?.reactionImage ||
          tapScene.correctImage ||
          tapScene.image
        );
      }
      if (gameState === "wrong") {
        return selectedHotspot?.reactionImage || tapScene.image;
      }
      return tapScene.image;
    }

    if (!choiceScene) return scene.image;
    if (gameState === "correct" && choiceScene.correctImage) {
      return choiceScene.correctImage;
    }
    if (gameState === "wrong" && selectedIndex !== null) {
      const originalIdx = shuffledOptions[selectedIndex]?.originalIndex;
      const wrongImg =
        originalIdx != null ? choiceScene.wrongImages[originalIdx] : null;
      if (wrongImg) return wrongImg;
    }
    return choiceScene.image;
  }, [
    tapScene,
    choiceScene,
    scene.image,
    gameState,
    selectedHotspot,
    selectedIndex,
    shuffledOptions,
    reducedMotion,
    cutoutSlideDone,
  ]);

  const removedOptionIds = useMemo(() => {
    const ids = removedByScene[scene.id];
    return ids ? new Set(ids) : undefined;
  }, [removedByScene, scene.id]);

  const triedHotspotIds = useMemo(() => {
    const ids = disabledHotspotIds[scene.id];
    return ids ? new Set(ids) : undefined;
  }, [disabledHotspotIds, scene.id]);

  const markWordLookedUp = useCallback((wordId: string) => {
    setLookedUpWords((prev) => {
      if (prev.has(wordId)) return prev;
      const next = new Set(prev);
      next.add(wordId);
      return next;
    });
  }, []);

  const finishWarmup = useCallback(() => {
    markWarmupSeen(warmupStorageKey);
    setSessionWarmupDone(true);
    setPracticeMode(false);
    (warmup?.words ?? []).forEach((wordId) => markWordLookedUp(wordId));
    audioController.stop();
    if (forceWarmup) {
      router.replace(`/story/${storySlug}`);
    }
  }, [forceWarmup, markWordLookedUp, router, storySlug, warmupStorageKey, warmup]);

  const handleAnswer = useCallback(
    (displayIndex: number) => {
      if (!choiceScene || isLocked || gameState !== "playing") return;
      const option = shuffledOptions[displayIndex];
      if (!option || removedOptionIds?.has(option.id)) return;

      ensureShuffled();
      setIsLocked(true);
      setSelectedIndex(displayIndex);
      introPlayedRef.current = sceneIndex;

      const originalIndex = option.originalIndex;
      const isCorrect = originalIndex === choiceScene.correctIndex;
      const reply = choiceScene.feedback[originalIndex]?.audio;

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
    [
      choiceScene,
      isLocked,
      gameState,
      shuffledOptions,
      hearts,
      reducedMotion,
      ensureShuffled,
      sceneIndex,
      removedOptionIds,
    ]
  );

  const handleHotspotSelect = useCallback(
    (hotspotId: string) => {
      if (!tapScene || isLocked || gameState !== "playing") return;
      if (triedHotspotIds?.has(hotspotId)) return;
      const hotspot = tapScene.hotspots.find((item) => item.id === hotspotId);
      if (!hotspot) return;

      setIsLocked(true);
      setSelectedHotspotId(hotspotId);
      introPlayedRef.current = sceneIndex;

      if (!audioController.isUnlocked()) {
        audioController.unlock();
      }

      const sfx = hotspot.correct
        ? imCafeMechanics.assets.matchCorrect
        : imCafeMechanics.assets.matchWrong;
      audioController.playQueue([
        { src: sfx, pauseAfterMs: 0 },
        { src: hotspot.audio, pauseAfterMs: 0 },
      ]);

      if (hotspot.glossaryId) {
        markWordLookedUp(hotspot.glossaryId);
      }

      if (hotspot.correct) {
        const shouldSlide = Boolean(hotspot.cutout) && !reducedMotion;
        setCutoutSlideDone(!shouldSlide);
        setGameState("correct");
        if (shouldSlide) {
          window.setTimeout(() => setCutoutSlideDone(true), 680);
        }
      } else {
        setDisabledHotspotIds((prev) => {
          const existing = prev[tapScene.id] ?? [];
          if (existing.includes(hotspotId)) return prev;
          return { ...prev, [tapScene.id]: [...existing, hotspotId] };
        });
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
    [
      tapScene,
      isLocked,
      gameState,
      triedHotspotIds,
      sceneIndex,
      markWordLookedUp,
      hearts,
      reducedMotion,
    ]
  );

  const handlePreview = useCallback(
    (displayIndex: number) => {
      if (!choiceScene || gameState !== "playing" || muted) return;
      const option = shuffledOptions[displayIndex];
      if (!option || removedOptionIds?.has(option.id)) return;
      if (!audioController.isUnlocked()) {
        audioController.unlock();
      }
      audioController.playOne(option.audio);
      introPlayedRef.current = sceneIndex;
    },
    [choiceScene, gameState, muted, shuffledOptions, sceneIndex, removedOptionIds]
  );

  const handleReplay = useCallback(() => {
    if (muted || showModal) return;
    if (!audioController.isUnlocked()) {
      audioController.unlock();
    }
    if (tapScene) {
      audioController.playOne(tapScene.lineAudio);
    } else {
      audioController.playOne(scene.lineAudio);
    }
    introPlayedRef.current = sceneIndex;
  }, [muted, showModal, tapScene, scene.lineAudio, sceneIndex]);

  const handleTapToStart = useCallback(() => {
    audioController.unlock();
    audioController.playQueue(sceneIntroQueue(scene));
    introPlayedRef.current = sceneIndex;
  }, [scene, sceneIndex]);

  const handleSagiHint = useCallback(() => {
    if (hintUsedByScene[scene.id] || gameState !== "playing") return;

    if (choiceScene) {
      ensureShuffled();
      const configured = choiceScene.hint?.removeOptionIds;
      const removals = pickHintRemovals(choiceScene, shuffledOptions, configured);
      setRemovedByScene((prev) => ({ ...prev, [scene.id]: removals }));
    }

    setHintUsedByScene((prev) => ({ ...prev, [scene.id]: true }));

    if (!muted) {
      if (!audioController.isUnlocked()) audioController.unlock();
      audioController.playOne(imCafeMechanics.assets.sagiPsst);
    }
  }, [
    hintUsedByScene,
    scene.id,
    gameState,
    choiceScene,
    ensureShuffled,
    shuffledOptions,
    muted,
  ]);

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
        setSelectedHotspotId(null);
        setCutoutSlideDone(true);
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
      markStoryCompleted(completedStorageKey);
      setGameState("complete");
    }
  }, [sceneIndex, scenes, isTransitioning, completedStorageKey]);

  const handleTryAgain = useCallback(() => {
    audioController.stop();
    setGameState("playing");
    setSelectedIndex(null);
    setSelectedHotspotId(null);
    setCutoutSlideDone(true);
    setIsLocked(false);
  }, []);

  const handleRestart = useCallback(() => {
    audioController.stop();
    setSceneIndex(0);
    setHearts(totalHearts);
    setGameState("playing");
    setSelectedIndex(null);
    setSelectedHotspotId(null);
    setShowHint(false);
    setShowModal(false);
    setIsLocked(false);
    setHeartJustLost(false);
    setIsTransitioning(false);
    introPlayedRef.current = null;
    setShuffleCache({ map: {}, version: Date.now() });
    setHintUsedByScene({});
    setRemovedByScene({});
    setDisabledHotspotIds({});
    setLookedUpWords(new Set());
    setSessionWarmupDone(false);
    setPracticeMode(false);
  }, [totalHearts]);

  const handlePracticeWords = useCallback(() => {
    audioController.stop();
    setGameState("playing");
    setSceneIndex(0);
    setSelectedIndex(null);
    setSelectedHotspotId(null);
    setShowHint(false);
    setIsLocked(false);
    setHintUsedByScene({});
    setRemovedByScene({});
    setDisabledHotspotIds({});
    setShuffleCache({ map: {}, version: Date.now() });
    introPlayedRef.current = null;
    setSessionWarmupDone(false);
    setPracticeMode(true);
    router.replace(`/story/${storySlug}?practice=1`);
  }, [router, storySlug]);

  const selectedFeedback = useMemo((): SceneFeedback | null => {
    if (tapScene && selectedHotspot) {
      return {
        translation: "",
        text: hotspotLabelText(selectedHotspot),
        audio: selectedHotspot.audio,
        reply: selectedHotspot.reply,
      };
    }
    if (!choiceScene || selectedIndex === null) return null;
    const originalIdx = shuffledOptions[selectedIndex]?.originalIndex;
    if (originalIdx == null) return null;
    return choiceScene.feedback[originalIdx];
  }, [tapScene, selectedHotspot, choiceScene, selectedIndex, shuffledOptions]);

  const overlayAltText = useMemo(() => {
    if (tapScene) {
      if (gameState === "correct") {
        return selectedHotspot?.reply?.englishHint || tapScene.description;
      }
      return selectedHotspot?.reply?.englishHint || selectedFeedback?.text;
    }
    if (!choiceScene) return scene.description;
    if (gameState === "correct") {
      return choiceScene.feedback[choiceScene.correctIndex]?.text || choiceScene.description;
    }
    return selectedFeedback?.text;
  }, [tapScene, choiceScene, scene.description, gameState, selectedHotspot, selectedFeedback]);

  const correctOption = tapScene
    ? tapScene.hotspots.find((hotspot) => hotspot.correct)?.label.de ?? ""
    : choiceScene
      ? choiceScene.options[choiceScene.correctIndex].text
      : "";

  const showTapToStart =
    screen === "story" &&
    gameState === "playing" &&
    !muted &&
    (!audioUnlocked || playBlocked);

  const taskText =
    tapScene && audioOnlyMode && tapScene.replay?.task
      ? tapScene.replay.task
      : scene.task;

  const glowId =
    tapScene && hintUsedByScene[scene.id]
      ? tapScene.hotspots.find((hotspot) => hotspot.correct)?.id ?? null
      : null;

  const header = (
    <StoryHeader
      storyTitle={storyTitle}
      completedScenes={screen === "warmup" ? 0 : progress.completed}
      totalScenes={progress.total}
      hearts={hearts}
      totalHearts={totalHearts}
      heartJustLost={heartJustLost}
    />
  );

  if (screen === "warmup") {
    return (
      <div className={`${styles.container} ${styles.locked}`} data-story-locked>
        {header}
        <WordWarmup
          words={warmupWords}
          skippable={warmupSkippable}
          matchCorrectAudio={imCafeMechanics.assets.matchCorrect}
          matchWrongAudio={imCafeMechanics.assets.matchWrong}
          onSkip={finishWarmup}
          onComplete={finishWarmup}
        />
      </div>
    );
  }

  if (gameState === "complete") {
    return (
      <div className={styles.container}>
        {header}
        {ending ? (
          <StoryEnding
            ending={ending}
            onPlayAgain={handleRestart}
            glossary={glossary}
            lookedUpWordIds={lookedUpWords}
            recapWordIds={imCafeMechanics.recapWordIds}
            onWordLookedUp={markWordLookedUp}
            onPracticeWords={handlePracticeWords}
          />
        ) : (
          <StoryComplete onPlayAgain={handleRestart} />
        )}
      </div>
    );
  }

  const focusX = scene.focus?.x ?? 50;
  const focusY = scene.focus?.y ?? 45;
  const highlightWordId =
    hintUsedByScene[scene.id] && !listeningMode
      ? (tapScene?.hint?.highlight ?? choiceScene?.hint?.highlight ?? null)
      : null;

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
    glossary,
    onWordLookedUp: markWordLookedUp,
    highlightWordId,
    sagiHintIcon: imCafeMechanics.assets.sagiHintIcon,
    sagiHintUsed: Boolean(hintUsedByScene[scene.id]),
    sagiHintDisabled: gameState !== "playing" || showModal,
    onSagiHint: handleSagiHint,
    audioOnly: Boolean(tapScene && audioOnlyMode),
    textRevealed: Boolean(textRevealedByScene[scene.id] || !audioOnlyMode),
    onShowText: () =>
      setTextRevealedByScene((prev) => ({ ...prev, [scene.id]: true })),
    hideEnglishHint: Boolean(tapScene && audioOnlyMode && listeningMode),
    compact: Boolean(tapScene),
  };

  const showHotspots = Boolean(tapScene) && gameState === "playing";
  const pulseHotspots =
    Boolean(tapScene) && !hotspotPulseDone[scene.id] && gameState === "playing";
  const slidingCutout =
    tapScene &&
    gameState === "correct" &&
    selectedHotspot?.cutout &&
    !cutoutSlideDone &&
    !reducedMotion &&
    tapScene.slideTarget
      ? {
          src: selectedHotspot.cutout,
          from: selectedHotspot,
          to: tapScene.slideTarget,
        }
      : null;
  const showTapOverlay = showHotspots || Boolean(slidingCutout);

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
            isCorrect={gameState === "correct" && cutoutSlideDone}
            reducedMotion={reducedMotion}
            allWrongImages={sceneWrongImages(scene)}
            correctImage={scene.correctImage}
            nextSceneMainImage={nextScene?.image}
            nextSceneCorrectImage={nextScene?.correctImage}
            focusX={focusX}
            focusY={focusY}
            imageSize={scene.imageSize ?? { width: 720, height: 1280 }}
            showOverlayContent={showTapOverlay}
            overlayContent={
              tapScene ? (
                <HotspotLayer
                  hotspots={tapScene.hotspots}
                  disabled={isLocked || gameState !== "playing"}
                  disabledIds={triedHotspotIds}
                  glowId={glowId}
                  showHotspots={showHotspots}
                  pulse={pulseHotspots}
                  reducedMotion={reducedMotion}
                  onSelect={handleHotspotSelect}
                  slidingCutout={slidingCutout}
                />
              ) : null
            }
          />
          <div className={styles.mobilePrompt}>
            <SpeechBubble {...speechProps} isMobile />
            {!tapScene && scene.task ? (
              <p className={styles.mobileTask}>{scene.task}</p>
            ) : null}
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
              <span>Munich · {getSceneLabel(scenes, sceneIndex)}</span>
            </div>
            <h1 className={styles.narration}>{scene.description}</h1>
            <SpeechBubble {...speechProps} />
            {showTapToStart && (
              <button type="button" className={styles.tapToStart} onClick={handleTapToStart}>
                Tap to start
              </button>
            )}
          </div>

          <div
            className={`${styles.answers} ${tapScene ? styles.tapAnswers : ""}`}
          >
            {taskText ? <p className={styles.task}>{taskText}</p> : null}
            {tapScene && gameState === "playing" ? (
              <p className={styles.mobileTapTask}>{taskText}</p>
            ) : null}
            {choiceScene ? (
              <AnswerOptions
                options={shuffledOptions}
                selectedIndex={selectedIndex}
                gameState={gameState}
                muted={muted}
                onSelect={handleAnswer}
                onPreview={handlePreview}
                removedOptionIds={removedOptionIds}
              />
            ) : null}
          </div>

          <FeedbackBar
            gameState={gameState}
            feedback={selectedFeedback}
            correctOption={correctOption}
            heartsRemaining={hearts}
            onContinue={handleContinue}
            onTryAgain={handleTryAgain}
            isLoading={isTransitioning}
            glossary={glossary}
            muted={muted}
            onWordLookedUp={markWordLookedUp}
            playingLabel={tapScene ? taskText || "Choose an item" : "Choose your answer"}
            bonusPhrase={
              gameState === "correct" && choiceScene
                ? choiceScene.bonusPhrase ?? null
                : null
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
