import styles from "./XpBadge.module.scss";

type XpBadgeProps = {
  xp: number;
};

export function XpBadge({ xp }: XpBadgeProps) {
  return (
    <p className={`${styles.badge} inline-flex items-center gap-2`}>
      <span className={styles.label}>XP</span>
      <span className={styles.value}>{xp}</span>
    </p>
  );
}
