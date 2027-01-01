"use client";

import type { ShuffledOption } from "@/lib/types";
import { isPlayableAudio } from "@/lib/types";
import styles from "./AnswerOptions.module.scss";

type GameState = "playing" | "correct" | "wrong" | "complete";

type AnswerOptionsProps = {
  options: ShuffledOption[];
  selectedIndex: number | null;
  gameState: GameState;
  muted?: boolean;
  onSelect: (index: number) => void;
  onPreview?: (index: number) => void;
  /** Option ids removed by Sagi hint — stay in place but faded/disabled. */
  removedOptionIds?: ReadonlySet<string> | string[];
};

export function AnswerOptions({
  options,
  selectedIndex,
  gameState,
  muted,
  onSelect,
  onPreview,
  removedOptionIds,
}: AnswerOptionsProps) {
  const removed = removedOptionIds
    ? removedOptionIds instanceof Set
      ? removedOptionIds
      : new Set(removedOptionIds)
    : null;

  return (
    <section className={styles.options} aria-label="Choose a response">
      {options.map((option, displayIndex) => {
        const isSelected = selectedIndex === displayIndex;
        const showCorrect = gameState === "correct" && isSelected;
        const showWrong = gameState === "wrong" && isSelected;
        const isRemoved = Boolean(removed?.has(option.id));
        const isLocked = gameState !== "playing" || isRemoved;
        const canPreview = Boolean(onPreview && isPlayableAudio(option.audio));

        let cardClass = styles.card;
        if (showCorrect) cardClass += ` ${styles.correct}`;
        if (showWrong) cardClass += ` ${styles.wrong}`;
        if (isLocked) cardClass += ` ${styles.locked}`;
        if (isRemoved) cardClass += ` ${styles.removed}`;
        if (canPreview) cardClass += ` ${styles.withPreview}`;

        return (
          <div
            key={option.id}
            className={cardClass}
            aria-hidden={isRemoved || undefined}
          >
            <button
              type="button"
              className={styles.option}
              onClick={() => onSelect(displayIndex)}
              disabled={isLocked}
              aria-pressed={isSelected}
              tabIndex={isRemoved ? -1 : undefined}
              lang="de"
            >
              <span className={styles.key}>
                {showWrong ? (
                  <svg className={styles.keyX} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round">
                    <path d="M6 6l12 12M18 6 6 18" />
                  </svg>
                ) : showCorrect ? (
                  <svg className={styles.keyCheck} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12l5 5L20 7" />
                  </svg>
                ) : (
                  <span className={styles.keyN}>{displayIndex + 1}</span>
                )}
              </span>
              <span className={styles.text}>{option.text}</span>
            </button>
            {canPreview ? (
              <button
                type="button"
                className={styles.preview}
                aria-label={`Play audio: ${option.text}`}
                disabled={isLocked || muted}
                tabIndex={isRemoved ? -1 : undefined}
                onClick={(event) => {
                  event.stopPropagation();
                  onPreview?.(displayIndex);
                }}
              >
                <span className={styles.previewIcon} aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M11 5 6 9H3v6h3l5 4V5Z" fill="currentColor" />
                    <path d="M15.5 8.5a5 5 0 0 1 0 7" />
                    <path d="M18.5 6a8.5 8.5 0 0 1 0 12" />
                  </svg>
                </span>
              </button>
            ) : null}
          </div>
        );
      })}
    </section>
  );
}
