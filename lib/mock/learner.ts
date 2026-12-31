import type { LearnerDashboard } from "@/lib/types";

/** Placeholder dashboard until a backend exists. Not a curriculum. */
export const mockLearnerDashboard: LearnerDashboard = {
  stats: {
    displayName: "Learner",
    xp: 120,
    streakDays: 3,
    dailyGoalXp: 50,
    dailyXpEarned: 20,
  },
  lessons: [
    {
      id: "placeholder-greetings",
      title: "Greetings",
      summary: "Placeholder lesson. Say hello and introduce yourself.",
      xpReward: 10,
      status: "available",
    },
    {
      id: "placeholder-numbers",
      title: "Numbers",
      summary: "Placeholder lesson. Count from one to ten.",
      xpReward: 10,
      status: "available",
    },
    {
      id: "placeholder-cafe",
      title: "At the café",
      summary: "Placeholder lesson. Order a drink.",
      xpReward: 15,
      status: "locked",
    },
  ],
};
