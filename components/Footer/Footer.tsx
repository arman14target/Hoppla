import styles from "./Footer.module.scss";

export function Footer() {
  return (
    <footer className={`${styles.footer} mt-auto border-t`}>
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-1 px-4 py-6 text-sm sm:px-6">
        <p className={styles.title}>Hoppla</p>
        <p className={styles.copy}>
          German for English speakers. XP, streaks, and short lessons.
        </p>
      </div>
    </footer>
  );
}
