import { LessonCard } from "@/components/LessonCard";
import type { LessonPreview } from "@/lib/types";
import styles from "./LessonList.module.scss";

type LessonListProps = {
  lessons: LessonPreview[];
};

export function LessonList({ lessons }: LessonListProps) {
  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 className={styles.heading}>Lessons</h2>
        <p className={styles.note}>
          Placeholder lessons only. A full path comes later.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {lessons.map((lesson) => (
          <LessonCard key={lesson.id} lesson={lesson} />
        ))}
      </div>
    </section>
  );
}
