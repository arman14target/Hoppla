import Link from "next/link";
import styles from "./StoryComplete.module.scss";

type StoryCompleteProps = {
  onPlayAgain: () => void;
};

export function StoryComplete({ onPlayAgain }: StoryCompleteProps) {
  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <div className={styles.icon} aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
            <path d="m9 11 3 3L22 4" />
          </svg>
        </div>
        <h1 className={styles.title}>Story complete!</h1>
        <p className={styles.message}>
          Great job! You helped Sago and Sagi in the café.
        </p>
        <div className={styles.buttons}>
          <button type="button" className={styles.button} onClick={onPlayAgain}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
              <path d="M3 3v5h5" />
            </svg>
            <span>Play again</span>
          </button>
          <Link href="/" className={styles.backLink}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
            <span>Back to stories</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
