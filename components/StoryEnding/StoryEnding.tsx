"use client";

import { useCallback, useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import type { StoryEnding as StoryEndingData } from "@/lib/types";
import { withBasePath } from "@/lib/public-asset";
import { audioController } from "@/lib/audio/controller";
import {
  getMuteServerSnapshot,
  getMuteSnapshot,
  subscribeMute,
} from "@/lib/audio/mute-store";
import { endingAudioQueue } from "@/lib/audio/scene-clips";
import { MuteToggle } from "@/components/MuteToggle";
import styles from "./StoryEnding.module.scss";

type StoryEndingProps = {
  ending: StoryEndingData;
  onPlayAgain: () => void;
};

export function StoryEnding({ ending, onPlayAgain }: StoryEndingProps) {
  const titleId = useId();
  const regionRef = useRef<HTMLElement>(null);
  const playedRef = useRef(false);
  const [showHints, setShowHints] = useState(false);
  const muted = useSyncExternalStore(subscribeMute, getMuteSnapshot, getMuteServerSnapshot);

  const playEnding = useCallback(() => {
    if (!audioController.isUnlocked()) {
      audioController.unlock();
    }
    audioController.playQueue(endingAudioQueue(ending));
  }, [ending]);

  useEffect(() => {
    regionRef.current?.focus();
  }, []);

  useEffect(() => {
    if (muted || playedRef.current) return;
    playedRef.current = true;
    playEnding();
  }, [muted, playEnding]);

  useEffect(() => {
    return () => {
      audioController.stop();
    };
  }, []);

  const handleReplay = () => {
    if (muted) return;
    playEnding();
  };

  const handlePlayAgain = () => {
    audioController.stop();
    onPlayAgain();
  };

  const handleBack = () => {
    audioController.stop();
  };

  return (
    <section
      ref={regionRef}
      className={styles.ending}
      tabIndex={-1}
      aria-labelledby={titleId}
    >
      <h1 id={titleId} className={styles.srOnly}>
        Story ending
      </h1>

      <div className={styles.layout}>
        <div className={styles.art}>
          <Image
            src={withBasePath(ending.image)}
            alt={ending.description}
            fill
            sizes="(max-width: 600px) 324px, 450px"
            priority
            className={styles.image}
          />
        </div>

        <div className={styles.panel}>
          <div className={styles.toolbar}>
            <button
              type="button"
              className={styles.replay}
              onClick={handleReplay}
              disabled={muted}
              aria-label="Replay ending lines"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M11 5 6 9H3v6h3l5 4V5Z" />
                <path d="M15.5 8.5a5 5 0 0 1 0 7" />
              </svg>
            </button>
            <button
              type="button"
              className={styles.hintToggle}
              onClick={() => setShowHints((prev) => !prev)}
              aria-pressed={showHints}
            >
              English hint
            </button>
            <MuteToggle />
          </div>

          <div className={styles.dialogue}>
            {ending.lines.map((line) => (
              <div key={`${line.speaker}-${line.germanLine}`} className={styles.bubble}>
                <div className={styles.speakerRow}>
                  <span className={styles.who}>{line.speaker}</span>
                </div>
                <p className={styles.german} lang="de">
                  {line.germanLine}
                </p>
                {showHints ? <p className={styles.english}>{line.englishHint}</p> : null}
              </div>
            ))}
          </div>

          {ending.vocabulary && ending.vocabulary.length > 0 ? (
            <section className={styles.vocab} aria-label="New words">
              <h2>New words</h2>
              <ul lang="de">
                {ending.vocabulary.map((word) => (
                  <li key={word}>{word}</li>
                ))}
              </ul>
            </section>
          ) : null}

          <div className={styles.buttons}>
            <button type="button" className={styles.playAgain} onClick={handlePlayAgain}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                <path d="M3 3v5h5" />
              </svg>
              <span>Play again</span>
            </button>
            <Link href="/" className={styles.backLink} onClick={handleBack}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M19 12H5M12 19l-7-7 7-7" />
              </svg>
              <span>Back to stories</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
