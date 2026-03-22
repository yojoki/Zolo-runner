import { Router, type IRouter } from "express";
import { db, runsTable, profilesTable } from "@workspace/db";
import { UpdateProfileBody } from "@workspace/api-zod";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

async function getOrCreateProfile() {
  const profiles = await db.select().from(profilesTable).limit(1);
  if (profiles.length > 0) return profiles[0];
  const [profile] = await db.insert(profilesTable).values({ name: "Runner", weeklyGoalKm: 20 }).returning();
  return profile;
}

router.get("/profile", async (req, res) => {
  try {
    const profile = await getOrCreateProfile();

    const runs = await db.select().from(runsTable);
    const totalRuns = runs.length;
    const totalDistanceKm = runs.reduce((sum, r) => sum + r.distanceKm, 0);
    const totalCalories = runs.reduce((sum, r) => sum + r.caloriesBurned, 0);
    const personalBestKm = runs.reduce((best, r) => Math.max(best, r.distanceKm), 0);
    const personalBestPace = runs.reduce((best, r) => best === 0 ? r.avgPaceMinPerKm : Math.min(best, r.avgPaceMinPerKm), 0);

    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());
    weekStart.setHours(0, 0, 0, 0);

    const currentWeekRuns = runs.filter(r => new Date(r.startedAt) >= weekStart);
    const currentWeekKm = currentWeekRuns.reduce((sum, r) => sum + r.distanceKm, 0);

    const badges = [];
    if (totalRuns >= 1) badges.push({ id: 1, name: "First Steps", description: "Completed your first run", icon: "🏃", earnedAt: runs[0].startedAt.toISOString() });
    if (totalDistanceKm >= 10) badges.push({ id: 2, name: "10K Club", description: "Run a total of 10 km", icon: "🎯", earnedAt: new Date().toISOString() });
    if (totalDistanceKm >= 50) badges.push({ id: 3, name: "50K Warrior", description: "Run a total of 50 km", icon: "⚡", earnedAt: new Date().toISOString() });
    if (totalRuns >= 10) badges.push({ id: 4, name: "Consistent Runner", description: "Completed 10 runs", icon: "🔥", earnedAt: new Date().toISOString() });

    res.json({
      id: profile.id,
      name: profile.name,
      totalRuns,
      totalDistanceKm: Math.round(totalDistanceKm * 10) / 10,
      totalCalories,
      personalBestKm: Math.round(personalBestKm * 10) / 10,
      personalBestPace: Math.round(personalBestPace * 10) / 10,
      weeklyGoalKm: profile.weeklyGoalKm,
      currentWeekKm: Math.round(currentWeekKm * 10) / 10,
      badges,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get profile");
    res.status(500).json({ error: "Failed to get profile" });
  }
});

router.put("/profile", async (req, res) => {
  try {
    const body = UpdateProfileBody.parse(req.body);
    const profile = await getOrCreateProfile();
    const [updated] = await db.update(profilesTable)
      .set({ name: body.name, weeklyGoalKm: body.weeklyGoalKm ?? profile.weeklyGoalKm })
      .where(eq(profilesTable.id, profile.id))
      .returning();

    const runs = await db.select().from(runsTable);
    const totalRuns = runs.length;
    const totalDistanceKm = runs.reduce((sum, r) => sum + r.distanceKm, 0);
    const totalCalories = runs.reduce((sum, r) => sum + r.caloriesBurned, 0);
    const personalBestKm = runs.reduce((best, r) => Math.max(best, r.distanceKm), 0);
    const personalBestPace = runs.reduce((best, r) => best === 0 ? r.avgPaceMinPerKm : Math.min(best, r.avgPaceMinPerKm), 0);

    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());
    weekStart.setHours(0, 0, 0, 0);

    const currentWeekRuns = runs.filter(r => new Date(r.startedAt) >= weekStart);
    const currentWeekKm = currentWeekRuns.reduce((sum, r) => sum + r.distanceKm, 0);

    res.json({
      id: updated.id,
      name: updated.name,
      totalRuns,
      totalDistanceKm: Math.round(totalDistanceKm * 10) / 10,
      totalCalories,
      personalBestKm: Math.round(personalBestKm * 10) / 10,
      personalBestPace: Math.round(personalBestPace * 10) / 10,
      weeklyGoalKm: updated.weeklyGoalKm,
      currentWeekKm: Math.round(currentWeekKm * 10) / 10,
      badges: [],
    });
  } catch (err) {
    req.log.error({ err }, "Failed to update profile" );
    res.status(400).json({ error: "Invalid profile data" });
  }
});

router.get("/stats/weekly", async (req, res) => {
  try {
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());
    weekStart.setHours(0, 0, 0, 0);

    const runs = await db.select().from(runsTable);
    const weekRuns = runs.filter(r => new Date(r.startedAt) >= weekStart);

    const stats = days.map((day, idx) => {
      const dayRuns = weekRuns.filter(r => new Date(r.startedAt).getDay() === idx);
      return {
        day,
        distanceKm: Math.round(dayRuns.reduce((sum, r) => sum + r.distanceKm, 0) * 10) / 10,
        durationSeconds: dayRuns.reduce((sum, r) => sum + r.durationSeconds, 0),
      };
    });

    res.json(stats);
  } catch (err) {
    req.log.error({ err }, "Failed to get weekly stats");
    res.status(500).json({ error: "Failed to get weekly stats" });
  }
});

export default router;
