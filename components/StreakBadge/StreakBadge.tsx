import styles from "./StreakBadge.module.scss";

type StreakBadgeProps = {
  days: number;
};

export function StreakBadge({ days }: StreakBadgeProps) {
  const unit = days === 1 ? "day" : "days";

  return (
    <p className={`${styles.badge} inline-flex items-center gap-2`}>
      <span className={styles.flame} aria-hidden="true">
        ●
      </span>
      <span className={styles.value}>
        {days} {unit}
      </span>
    </p>
  );
}
