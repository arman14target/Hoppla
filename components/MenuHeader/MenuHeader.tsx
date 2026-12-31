import { MuteToggle } from "@/components/MuteToggle";
import styles from "./MenuHeader.module.scss";

export function MenuHeader() {
  return (
    <header className={styles.header}>
      <div className={styles.brand}>
        <div className={styles.brandMark} aria-hidden="true">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path
              d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H8l-4 3v-5.2A7.5 7.5 0 0 1 2.5 11.5 7.5 7.5 0 0 1 10 4h2.5A7.5 7.5 0 0 1 20 11.5Z"
              transform="translate(1 0)"
            />
            <path d="M8.5 11.5h.01M12.5 11.5h.01M16.5 11.5h.01" strokeWidth="3" />
          </svg>
        </div>
        <div className={styles.brandText}>
          <span className={styles.wordmark}>
            Hoppla<span>!</span>
          </span>
          <span className={styles.working}>working title</span>
        </div>
      </div>
      <MuteToggle />
    </header>
  );
}
