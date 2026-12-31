import Link from "next/link";
import styles from "./Header.module.scss";

export function Header() {
  return (
    <header className={`${styles.header} border-b`}>
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <Link href="/" className={`${styles.brand} flex items-baseline gap-2`}>
          <span className={styles.mark}>Hoppla</span>
          <span className={styles.tag}>Learn German</span>
        </Link>
        <nav className="flex items-center gap-4 text-sm" aria-label="Main">
          <Link href="/" className={styles.navLink}>
            Home
          </Link>
          <span className={styles.navMuted}>Lessons soon</span>
        </nav>
      </div>
    </header>
  );
}
