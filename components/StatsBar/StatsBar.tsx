import { Card } from "@/components/Card";
import { ProgressBar } from "@/components/ProgressBar";
import { StreakBadge } from "@/components/StreakBadge";
import { XpBadge } from "@/components/XpBadge";
import type { LearnerStats } from "@/lib/types";
import styles from "./StatsBar.module.scss";

type StatsBarProps = {
  stats: LearnerStats;
};

export function StatsBar({ stats }: StatsBarProps) {
  return (
    <Card className="gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className={styles.heading}>Today</h2>
        <div className="flex flex-wrap gap-2">
          <XpBadge xp={stats.xp} />
          <StreakBadge days={stats.streakDays} />
        </div>
      </div>
      <ProgressBar
        label="Daily goal"
        value={stats.dailyXpEarned}
        max={stats.dailyGoalXp}
      />
    </Card>
  );
}
