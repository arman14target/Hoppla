import { HeartBar } from "@/components/HeartBar";
import styles from "./StoryHeader.module.scss";

type StoryHeaderProps = {
  storyTitle: string;
  completedScenes: number;
  totalScenes: number;
  hearts: number;
  totalHearts: number;
  heartJustLost?: boolean;
};

export function StoryHeader({
  storyTitle,
  completedScenes,
  totalScenes,
  hearts,
  totalHearts,
  heartJustLost = false,
}: StoryHeaderProps) {
  const safeTotal = totalScenes <= 0 ? 1 : totalScenes;
  const clampedCompleted = Math.min(Math.max(completedScenes, 0), totalScenes);
  const progress = (clampedCompleted / safeTotal) * 100;

  return (
    <header className={styles.header}>
      <div className={styles.top}>
        <span className={styles.story}>{storyTitle}</span>
        <div
          className={styles.progress}
          role="progressbar"
          aria-valuenow={clampedCompleted}
          aria-valuemin={0}
          aria-valuemax={totalScenes}
          aria-label={`${clampedCompleted} of ${totalScenes} scenes completed`}
        >
          <span style={{ width: `${progress}%` }} />
        </div>
        <div className={styles.stats}>
          <HeartBar
            hearts={hearts}
            totalHearts={totalHearts}
            numScenes={totalScenes}
            justLost={heartJustLost}
          />
        </div>
      </div>
    </header>
  );
}
