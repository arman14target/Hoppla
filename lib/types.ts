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

export type SceneFeedbackReply = {
  speaker: string;
  germanLine: string;
  englishHint: string;
  showOnScreen: boolean;
};

export type SceneFeedback = {
  translation: string;
  text: string;
  audio?: string | null;
  reply?: SceneFeedbackReply;
};

export type SceneOption = {
  id: string;
  text: string;
  audio?: string | null;
};

export type SceneFocus = {
  x: number;
  y: number;
};

export type SceneHint = {
  /** Glossary word id to highlight in the speech line when the hint is used. */
  highlight?: string;
  removeOptionIds: string[];
};

export type StoryWarmup = {
  words: string[];
  skippable?: boolean;
};

export type CafeStoryData = {
  glossary?: string;
  warmup?: StoryWarmup;
  scenes: Scene[];
};

export type SceneBonusPhrase = {
  german: string;
  english: string;
};

export type Scene = {
  id: string;
  title: string;
  description: string;
  image: string;
  correctImage?: string | null;
  wrongImages: (string | null)[];
  focus?: SceneFocus;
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
  /** Optional Sagi hint; missing → any two wrong answers, no highlight. */
  hint?: SceneHint;
  /** Optional polite phrase shown after a correct answer (no audio). */
  bonusPhrase?: SceneBonusPhrase;
};

export type StoryEndingLine = {
  speaker: string;
  germanLine: string;
  englishHint: string;
  audio?: string | null;
};

export type StoryEnding = {
  image: string;
  description: string;
  lines: StoryEndingLine[];
  vocabulary?: string[];
};

export type ShuffledOption = SceneOption & {
  originalIndex: number;
};

export function isPlayableAudio(path: string | null | undefined): path is string {
  return Boolean(path && path !== "TODO");
}
