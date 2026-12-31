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
  audio?: string | null;
};

export type SceneOption = {
  id: string;
  text: string;
  audio?: string | null;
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
  answerSpeaker?: string;
  narratorAudio?: string | null;
  lineAudio?: string | null;
  options: SceneOption[];
  correctIndex: number;
  feedback: SceneFeedback[];
};

export type ShuffledOption = SceneOption & {
  originalIndex: number;
};

export function isPlayableAudio(path: string | null | undefined): path is string {
  return Boolean(path && path !== "TODO");
}
