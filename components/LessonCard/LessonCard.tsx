import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import type { LessonPreview } from "@/lib/types";
import styles from "./LessonCard.module.scss";

type LessonCardProps = {
  lesson: LessonPreview;
};

export function LessonCard({ lesson }: LessonCardProps) {
  const locked = lesson.status === "locked";
  const completed = lesson.status === "completed";

  return (
    <Card className={styles.card}>
      <div className="flex items-start justify-between gap-3">
        <h3 className={styles.title}>{lesson.title}</h3>
        <span className={styles.xp}>+{lesson.xpReward} XP</span>
      </div>
      <p className={styles.summary}>{lesson.summary}</p>
      <div className="mt-auto flex items-center justify-between gap-3">
        <span className={styles.status}>{statusLabel(lesson.status)}</span>
        <Button variant={locked ? "ghost" : "primary"} disabled={locked}>
          {completed ? "Review" : locked ? "Locked" : "Start"}
        </Button>
      </div>
    </Card>
  );
}

function statusLabel(status: LessonPreview["status"]) {
  if (status === "completed") {
    return "Completed";
  }

  if (status === "locked") {
    return "Locked";
  }

  return "Ready";
}
