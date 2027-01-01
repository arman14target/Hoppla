"use client";

import type { SceneBonusPhrase, SceneFeedback } from "@/lib/types";
import type { Glossary } from "@/lib/glossary/types";
import { TappableText } from "@/components/TappableText";
import styles from "./FeedbackBar.module.scss";

type GameState = "playing" | "correct" | "wrong" | "complete";

type FeedbackBarProps = {
  gameState: GameState;
  feedback: SceneFeedback | null;
  correctOption: string;
  heartsRemaining: number;
  onContinue: () => void;
  onTryAgain: () => void;
  isLoading?: boolean;
  glossary?: Glossary | null;
  muted?: boolean;
  onWordLookedUp?: (wordId: string) => void;
  bonusPhrase?: SceneBonusPhrase | null;
  playingLabel?: string;
};

export function FeedbackBar({
  gameState,
  feedback,
  correctOption,
  heartsRemaining,
  onContinue,
  onTryAgain,
  isLoading,
  glossary = null,
  muted,
  onWordLookedUp,
  bonusPhrase,
  playingLabel = "Choose your answer",
}: FeedbackBarProps) {
  if (gameState === "playing") {
    return (
      <footer className={styles.footer}>
        <div className={styles.footerNote}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 9h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9Z" />
            <path d="M17 10h1.5a2.5 2.5 0 0 1 0 5H17M8 3v3M12 3v3M3 21h16" />
          </svg>
          <span>{playingLabel}</span>
        </div>
      </footer>
    );
  }

  const reply =
    feedback?.reply?.showOnScreen && feedback.reply.germanLine
      ? feedback.reply
      : null;

  if (gameState === "correct") {
    return (
      <footer className={`${styles.footer} ${styles.correct}`} role="status" aria-live="polite">
        <div className={styles.feedback}>
          <span className={styles.feedbackIconCorrect}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12l5 5L20 7" />
            </svg>
          </span>
          <div>
            <h2>Correct!</h2>
            {feedback?.text ? <p>{feedback.text}</p> : null}
            {bonusPhrase ? (
              <p className={styles.bonusPhrase}>
                <span className={styles.bonusLabel}>Bonus phrase</span>
                <span lang="de">{bonusPhrase.german}</span>
                {bonusPhrase.english ? (
                  <span className={styles.bonusEnglish}> — {bonusPhrase.english}</span>
                ) : null}
              </p>
            ) : null}
            {reply ? (
              <p className={styles.reply}>
                <strong>{reply.speaker}:</strong>{" "}
                <span lang="de">
                  &ldquo;
                  <TappableText
                    text={reply.germanLine}
                    glossary={glossary}
                    muted={muted}
                    onWordLookedUp={onWordLookedUp}
                  />
                  &rdquo;
                </span>
                {reply.englishHint ? (
                  <span className={styles.replyHint}> {reply.englishHint}</span>
                ) : null}
              </p>
            ) : null}
          </div>
        </div>
        <button
          type="button"
          className={`${styles.actionCorrect} ${isLoading ? styles.loading : ""}`}
          onClick={onContinue}
          disabled={isLoading}
        >
          {isLoading ? (
            <span className={styles.spinner} aria-label="Loading" />
          ) : (
            "Continue"
          )}
        </button>
      </footer>
    );
  }

  if (gameState === "wrong") {
    const showTryAgain = heartsRemaining > 0;

    return (
      <footer className={`${styles.footer} ${styles.wrong}`} role="status" aria-live="polite">
        <div className={styles.feedback}>
          <span className={styles.feedbackIcon}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </span>
          <div>
            <h2>Not quite!</h2>
            <p>
              {feedback?.translation
                ? `Oops! You just said '${feedback.translation}.' `
                : feedback?.text
                  ? `${feedback.text}. `
                  : null}
              Try: <strong lang="de">{correctOption}</strong>
            </p>
            {reply ? (
              <p className={styles.reply}>
                <strong>{reply.speaker}:</strong>{" "}
                <span lang="de">
                  &ldquo;
                  <TappableText
                    text={reply.germanLine}
                    glossary={glossary}
                    muted={muted}
                    onWordLookedUp={onWordLookedUp}
                  />
                  &rdquo;
                </span>
                {reply.englishHint ? (
                  <span className={styles.replyHint}> {reply.englishHint}</span>
                ) : null}
              </p>
            ) : null}
          </div>
        </div>
        {showTryAgain ? (
          <button type="button" className={styles.actionWrong} onClick={onTryAgain}>
            Try again
          </button>
        ) : (
          <button type="button" className={styles.actionWrong} disabled>
            Try again
          </button>
        )}
      </footer>
    );
  }

  return null;
}
