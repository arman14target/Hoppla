"use client";

import type { ShuffledOption } from "@/lib/types";
import styles from "./AnswerOptions.module.scss";

type GameState = "playing" | "correct" | "wrong" | "complete";

type AnswerOptionsProps = {
  options: ShuffledOption[];
  selectedIndex: number | null;
  gameState: GameState;
  onSelect: (index: number) => void;
};

export function AnswerOptions({
  options,
  selectedIndex,
  gameState,
  onSelect,
}: AnswerOptionsProps) {
  return (
    <section className={styles.options} aria-label="Choose a response">
      {options.map((option, displayIndex) => {
        const isSelected = selectedIndex === displayIndex;
        const showCorrect = gameState === "correct" && isSelected;
        const showWrong = gameState === "wrong" && isSelected;

        let optionClass = styles.option;
        if (showCorrect) optionClass += ` ${styles.correct}`;
        if (showWrong) optionClass += ` ${styles.wrong}`;

        const isDisabled = gameState !== "playing";

        return (
          <button
            key={displayIndex}
            type="button"
            className={optionClass}
            onClick={() => onSelect(displayIndex)}
            disabled={isDisabled}
            aria-pressed={isSelected}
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
        );
      })}
    </section>
  );
}
