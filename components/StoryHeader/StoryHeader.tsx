"use client";

import Link from "next/link";
import { HeartBar } from "@/components/HeartBar";
import { MuteToggle } from "@/components/MuteToggle";
import { audioController } from "@/lib/audio/controller";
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
        <Link
          href="/"
          className={styles.close}
          aria-label="Back to stories"
          onClick={() => audioController.stop()}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </Link>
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
          <MuteToggle className={styles.mute} />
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
