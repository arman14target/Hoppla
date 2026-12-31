import { mockLearnerDashboard } from "@/lib/mock/learner";
import type { LearnerDashboard } from "@/lib/types";

/**
 * Data seam for a future backend.
 * Today this returns mock data. Later, replace the body with an HTTP call
 * to a Node API (NestJS or similar) without changing page or component code.
 */
export async function getLearnerDashboard(): Promise<LearnerDashboard> {
  return mockLearnerDashboard;
}
