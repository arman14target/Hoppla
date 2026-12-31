import { HeartBar } from "@/components/HeartBar";
import styles from "./StoryHeader.module.scss";

type StoryHeaderProps = {
  storyTitle: string;
  currentScene: number;
  totalScenes: number;
  hearts: number;
  totalHearts: number;
};

export function StoryHeader({
  storyTitle,
  currentScene,
  totalScenes,
  hearts,
  totalHearts,
}: StoryHeaderProps) {
  const progress = (currentScene / totalScenes) * 100;

  return (
    <header className={styles.header}>
      <div className={styles.top}>
        <span className={styles.story}>{storyTitle}</span>
        <div
          className={styles.progress}
          role="progressbar"
          aria-valuenow={currentScene}
          aria-valuemin={0}
          aria-valuemax={totalScenes}
          aria-label={`Scene ${currentScene} of ${totalScenes}`}
        >
          <span style={{ width: `${progress}%` }} />
        </div>
        <div className={styles.stats}>
          <HeartBar hearts={hearts} totalHearts={totalHearts} numScenes={totalScenes} />
        </div>
      </div>
    </header>
  );
}
