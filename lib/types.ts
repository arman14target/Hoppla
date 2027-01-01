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

export type SceneImageSize = {
  width: number;
  height: number;
};

export type SceneIntroLine = {
  speaker: string;
  germanLine: string;
  englishHint: string;
  audio?: string | null;
};

export type SceneReplayConfig = {
  audioOnly?: boolean;
  task?: string;
};

export type TapObjectsHint = {
  effect?: "glow";
  highlight?: string;
};

export type HotspotLabel = {
  de: string;
  en: string;
};

export type HotspotShape = "rect" | "ellipse";

export type Hotspot = {
  id: string;
  label: HotspotLabel;
  glossaryId?: string;
  shape: HotspotShape;
  /** Top-left of bounding box, percent of full image (0–100). */
  x: number;
  y: number;
  w: number;
  h: number;
  correct: boolean;
  reactionImage?: string | null;
  cutout?: string | null;
  audio?: string | null;
  /** Extra feedback copy after the item label (ordering tip, etc.). */
  feedbackText?: string;
  reply?: SceneFeedbackReply;
};

type SceneBase = {
  id: string;
  title: string;
  description: string;
  image: string;
  imageSize?: SceneImageSize;
  correctImage?: string | null;
  focus?: SceneFocus;
  speaker: string;
  germanLine: string;
  englishHint: string;
  task: string;
  answerSpeaker?: string;
  narratorAudio?: string | null;
  lineAudio?: string | null;
  /** When set, this step is a child of another scene for menu/progress labeling. */
  parentSceneId?: string;
};

export type ChoiceScene = SceneBase & {
  type?: "choice";
  wrongImages: (string | null)[];
  options: SceneOption[];
  correctIndex: number;
  feedback: SceneFeedback[];
  /** Optional Sagi hint; missing → any two wrong answers, no highlight. */
  hint?: SceneHint;
  /** Optional polite phrase shown after a correct answer (no audio). */
  bonusPhrase?: SceneBonusPhrase;
};

export type TapObjectsScene = SceneBase & {
  type: "tapObjects";
  intro?: SceneIntroLine[];
  replay?: SceneReplayConfig;
  hint?: TapObjectsHint;
  slideTarget?: SceneFocus;
  hotspots: Hotspot[];
};

export type Scene = ChoiceScene | TapObjectsScene;

export type StoryEndingLine = {
  speaker: string;
  germanLine: string;
  englishHint: string;
  audio?: string | null;
};

export type StoryVocabGroup = {
  title: string;
  words: string[];
};

export type StoryEnding = {
  image: string;
  description: string;
  lines: StoryEndingLine[];
  vocabulary?: string[];
  /** Optional extra recap groups (e.g. cake-counter words). */
  vocabularyGroups?: StoryVocabGroup[];
};

export type ShuffledOption = SceneOption & {
  originalIndex: number;
};

export function isPlayableAudio(path: string | null | undefined): path is string {
  return Boolean(path && path !== "TODO");
}

export function isTapObjectsScene(scene: Scene): scene is TapObjectsScene {
  return scene.type === "tapObjects";
}

export function isChoiceScene(scene: Scene): scene is ChoiceScene {
  return !isTapObjectsScene(scene);
}
