"use client";

import { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import type { Glossary, GlossaryEntry } from "@/lib/glossary/types";
import { formatGlossaryLabel } from "@/lib/glossary/types";
import { withBasePath } from "@/lib/public-asset";
import { audioController } from "@/lib/audio/controller";
import {
  getMuteServerSnapshot,
  getMuteSnapshot,
  subscribeMute,
} from "@/lib/audio/mute-store";
import { isPlayableAudio } from "@/lib/types";
import { MuteToggle } from "@/components/MuteToggle";
import styles from "./WordWarmup.module.scss";

type WarmupWord = {
  id: string;
  entry: GlossaryEntry;
};

type WordWarmupProps = {
  words: WarmupWord[];
  skippable?: boolean;
  matchCorrectAudio?: string;
  matchWrongAudio?: string;
  onSkip: () => void;
  onComplete: () => void;
};

function shuffleIds<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function subscribeMotion(cb: () => void): () => void {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

function getMotionSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function WordCardImage({ entry, label }: { entry: GlossaryEntry; label: string }) {
  const [failed, setFailed] = useState(!entry.image);

  if (failed || !entry.image) {
    return (
      <div className={styles.imageFallback} aria-hidden="true">
        <span lang="de">{entry.article ? `${entry.article} ${entry.de}` : entry.de}</span>
      </div>
    );
  }

  return (
    <Image
      src={withBasePath(entry.image)}
      alt={label}
      fill
      sizes="(max-width: 600px) 42vw, 180px"
      className={styles.image}
      onError={() => setFailed(true)}
      unoptimized
    />
  );
}

export function WordWarmup({
  words,
  skippable = true,
  matchCorrectAudio,
  matchWrongAudio,
  onSkip,
  onComplete,
}: WordWarmupProps) {
  const muted = useSyncExternalStore(subscribeMute, getMuteSnapshot, getMuteServerSnapshot);
  const reducedMotion = useSyncExternalStore(subscribeMotion, getMotionSnapshot, () => false);
  const [phase, setPhase] = useState<"cards" | "match">("cards");
  const [cardIndex, setCardIndex] = useState(0);
  const [selectedWordId, setSelectedWordId] = useState<string | null>(null);
  const [matched, setMatched] = useState<Set<string>>(() => new Set());
  const [shakeId, setShakeId] = useState<string | null>(null);
  const wordIdsKey = words.map((word) => word.id).join("|");
  const [pictureOrder, setPictureOrder] = useState<string[]>(() =>
    shuffleIds(words.map((word) => word.id))
  );
  const [orderKey, setOrderKey] = useState(wordIdsKey);

  if (wordIdsKey !== orderKey) {
    setOrderKey(wordIdsKey);
    setPictureOrder(shuffleIds(words.map((word) => word.id)));
  }

  const current = words[cardIndex];
  const allMatched = matched.size === words.length && words.length > 0;

  const playClip = useCallback(
    (path: string | null | undefined) => {
      if (muted || !isPlayableAudio(path)) return;
      if (!audioController.isUnlocked()) audioController.unlock();
      audioController.playOne(path);
    },
    [muted]
  );

  const playWord = useCallback(
    (entry: GlossaryEntry) => {
      playClip(entry.audio);
    },
    [playClip]
  );

  const handleNextCard = () => {
    if (cardIndex >= words.length - 1) {
      setPhase("match");
      setSelectedWordId(null);
      return;
    }
    setCardIndex((prev) => prev + 1);
  };

  const handlePickWord = (wordId: string) => {
    if (matched.has(wordId)) return;
    setSelectedWordId(wordId);
    const entry = words.find((word) => word.id === wordId)?.entry;
    if (entry) playWord(entry);
  };

  const handlePickPicture = (wordId: string) => {
    if (!selectedWordId || matched.has(wordId)) return;

    if (selectedWordId === wordId) {
      playClip(matchCorrectAudio);
      setMatched((prev) => new Set(prev).add(wordId));
      setSelectedWordId(null);
      return;
    }

    playClip(matchWrongAudio);
    if (!reducedMotion) {
      setShakeId(wordId);
      window.setTimeout(() => setShakeId(null), 420);
    }
  };

  const leftWords = useMemo(() => words, [words]);

  return (
    <section className={styles.warmup} aria-label="Word warm-up">
      <header className={styles.header}>
        <div className={styles.titleBlock}>
          <p className={styles.kicker}>Before the story</p>
          <h1 className={styles.title}>Word warm-up</h1>
        </div>
        <div className={styles.tools}>
          <MuteToggle />
          {skippable ? (
            <button type="button" className={styles.skip} onClick={onSkip}>
              Skip
            </button>
          ) : null}
        </div>
      </header>

      {phase === "cards" && current ? (
        <div className={styles.cards}>
          <article className={styles.card}>
            <div className={styles.art}>
              <WordCardImage
                entry={current.entry}
                label={formatGlossaryLabel(current.entry)}
              />
            </div>
            <p className={styles.german} lang="de">
              {current.entry.article
                ? `${current.entry.article} ${current.entry.de}`
                : current.entry.de}
            </p>
            <p className={styles.english} lang="en">
              {current.entry.en}
            </p>
            <button
              type="button"
              className={styles.speaker}
              onClick={() => playWord(current.entry)}
              disabled={muted || !isPlayableAudio(current.entry.audio)}
              aria-label={`Play ${current.entry.de}`}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M11 5 6 9H3v6h3l5 4V5Z" />
                <path d="M15.5 8.5a5 5 0 0 1 0 7" />
              </svg>
              <span>Listen</span>
            </button>
          </article>

          <div className={styles.dots} aria-hidden="true">
            {words.map((word, index) => (
              <span
                key={word.id}
                className={`${styles.dot} ${index === cardIndex ? styles.dotActive : ""}`}
              />
            ))}
          </div>

          <button type="button" className={styles.primary} onClick={handleNextCard}>
            {cardIndex >= words.length - 1 ? "Match the words" : "Next"}
          </button>
        </div>
      ) : (
        <div className={styles.match}>
          <p className={styles.matchPrompt}>Tap a German word, then its picture.</p>
          <div className={styles.matchGrid}>
            <ul className={styles.wordList} aria-label="German words">
              {leftWords.map((word) => {
                const isMatched = matched.has(word.id);
                const isSelected = selectedWordId === word.id;
                return (
                  <li key={word.id}>
                    <button
                      type="button"
                      className={`${styles.wordBtn} ${isSelected ? styles.selected : ""} ${isMatched ? styles.locked : ""}`}
                      disabled={isMatched}
                      lang="de"
                      onClick={() => handlePickWord(word.id)}
                    >
                      {word.entry.article
                        ? `${word.entry.article} ${word.entry.de}`
                        : word.entry.de}
                    </button>
                  </li>
                );
              })}
            </ul>
            <ul className={styles.pictureList} aria-label="Pictures">
              {pictureOrder.map((wordId) => {
                const word = words.find((item) => item.id === wordId);
                if (!word) return null;
                const isMatched = matched.has(wordId);
                return (
                  <li key={wordId}>
                    <button
                      type="button"
                      className={`${styles.pictureBtn} ${isMatched ? styles.locked : ""} ${shakeId === wordId ? styles.shake : ""}`}
                      disabled={isMatched || !selectedWordId}
                      aria-label={formatGlossaryLabel(word.entry)}
                      onClick={() => handlePickPicture(wordId)}
                    >
                      <WordCardImage entry={word.entry} label={word.entry.de} />
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {allMatched ? (
            <button type="button" className={styles.primary} onClick={onComplete}>
              Start story
            </button>
          ) : (
            <p className={styles.matchProgress}>
              {matched.size} / {words.length} matched
            </p>
          )}
        </div>
      )}
    </section>
  );
}

export function buildWarmupWords(
  glossary: Glossary,
  wordIds: readonly string[]
): WarmupWord[] {
  return wordIds
    .map((id) => {
      const entry = glossary[id];
      if (!entry) {
        return {
          id,
          entry: {
            de: id,
            en: "",
            audio: null,
            image: null,
          },
        };
      }
      return { id, entry };
    })
    .filter((word) => Boolean(word.entry.de));
}
