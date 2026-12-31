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

export type SceneFeedback = {
  translation: string;
  text: string;
};

export type Scene = {
  id: string;
  title: string;
  description: string;
  image: string;
  correctImage?: string | null;
  wrongImages: (string | null)[];
  speaker: string;
  germanLine: string;
  englishHint: string;
  task: string;
  options: string[];
  correctIndex: number;
  feedback: SceneFeedback[];
};

export type ShuffledOption = {
  text: string;
  originalIndex: number;
};
