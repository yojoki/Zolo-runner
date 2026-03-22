import { Router, type IRouter } from "express";

const router: IRouter = Router();

const TRAINING_PLANS = [
  {
    id: 1,
    name: "5K for Beginners",
    description: "Build your first 5K from the ground up with a gradual 8-week plan. Perfect for new runners.",
    targetDistanceKm: 5,
    durationWeeks: 8,
    difficulty: "beginner" as const,
    weeklyRunsCount: 3,
  },
  {
    id: 2,
    name: "10K Intermediate",
    description: "Bridge the gap between 5K and 10K with structured speed and endurance training.",
    targetDistanceKm: 10,
    durationWeeks: 10,
    difficulty: "intermediate" as const,
    weeklyRunsCount: 4,
  },
  {
    id: 3,
    name: "Half Marathon Guide",
    description: "Conquer the 21.1K distance with a 12-week comprehensive plan blending tempo runs and long runs.",
    targetDistanceKm: 21.1,
    durationWeeks: 12,
    difficulty: "intermediate" as const,
    weeklyRunsCount: 4,
  },
  {
    id: 4,
    name: "Marathon Advanced",
    description: "Train for the full 42.2K marathon with advanced periodization and peak-week strategy.",
    targetDistanceKm: 42.2,
    durationWeeks: 16,
    difficulty: "advanced" as const,
    weeklyRunsCount: 5,
  },
  {
    id: 5,
    name: "Speed Booster",
    description: "Improve your pace and race times with 6 weeks of interval and tempo workouts.",
    targetDistanceKm: 8,
    durationWeeks: 6,
    difficulty: "intermediate" as const,
    weeklyRunsCount: 4,
  },
  {
    id: 6,
    name: "Fat Burn & Fitness",
    description: "Combine easy runs and cross-training to maximize calorie burn and overall fitness.",
    targetDistanceKm: 6,
    durationWeeks: 8,
    difficulty: "beginner" as const,
    weeklyRunsCount: 3,
  },
];

router.get("/goals", (_req, res) => {
  res.json(TRAINING_PLANS);
});

export default router;
