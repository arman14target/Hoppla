import { Hero } from "@/components/Hero";
import { LessonList } from "@/components/LessonList";
import { StatsBar } from "@/components/StatsBar";
import { getLearnerDashboard } from "@/lib/api/learner";

export default async function HomePage() {
  const dashboard = await getLearnerDashboard();

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-10 px-4 py-10 sm:px-6">
      <Hero displayName={dashboard.stats.displayName} />
      <StatsBar stats={dashboard.stats} />
      <LessonList lessons={dashboard.lessons} />
    </div>
  );
}
