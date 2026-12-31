export type LessonStatus = "available" | "locked" | "completed";

export type LessonPreview = {
  id: string;
  title: string;
  summary: string;
  xpReward: number;
  status: LessonStatus;
};

export type LearnerStats = {
  displayName: string;
  xp: number;
  streakDays: number;
  dailyGoalXp: number;
  dailyXpEarned: number;
};

export type LearnerDashboard = {
  stats: LearnerStats;
  lessons: LessonPreview[];
};
