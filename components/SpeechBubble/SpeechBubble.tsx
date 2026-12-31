import { isPlayableAudio } from "@/lib/types";
import styles from "./SpeechBubble.module.scss";

type SpeechBubbleProps = {
  speaker: string;
  germanLine: string;
  englishHint: string;
  showHint: boolean;
  onToggleHint: () => void;
  isMobile?: boolean;
  lineAudio?: string | null;
  muted?: boolean;
  replayDisabled?: boolean;
  onReplay?: () => void;
};

export function SpeechBubble({
  speaker,
  germanLine,
  englishHint,
  showHint,
  onToggleHint,
  isMobile,
  lineAudio,
  muted,
  replayDisabled,
  onReplay,
}: SpeechBubbleProps) {
  const bubbleClass = isMobile
    ? `${styles.speech} ${styles.mobile}`
    : styles.speech;
  const canReplay = Boolean(onReplay && isPlayableAudio(lineAudio));

  return (
    <div className={bubbleClass}>
      <div className={styles.speakerRow}>
        <span className={styles.avatar}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 9h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9Z" />
            <path d="M17 10h1.5a2.5 2.5 0 0 1 0 5H17M8 3v3M12 3v3M3 21h16" />
          </svg>
        </span>
        <span className={styles.who}>{speaker}</span>
      </div>
      <div className={styles.tools}>
        {canReplay && (
          <button
            type="button"
            className={styles.replay}
            onClick={onReplay}
            disabled={muted || replayDisabled}
            aria-label="Replay waiter's line"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M11 5 6 9H3v6h3l5 4V5Z" />
              <path d="M15.5 8.5a5 5 0 0 1 0 7" />
            </svg>
          </button>
        )}
        <button
          type="button"
          className={styles.hint}
          onClick={onToggleHint}
          aria-pressed={showHint}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 5h9M8.5 3v2M6 5c.4 3.3 2.2 5.6 5.5 7M11.5 5c-.8 3.7-3.3 6.3-7.5 8M13 21l4-10 4 10M14.5 17.5h5" />
          </svg>
          <span>English hint</span>
        </button>
      </div>
      <p lang="de">{germanLine}</p>
      {showHint && englishHint && (
        <div className={styles.translation} lang="en">
          {englishHint}
        </div>
      )}
    </div>
  );
}
