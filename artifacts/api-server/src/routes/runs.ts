import { Router, type IRouter } from "express";
import { db, runsTable } from "@workspace/db";
import { CreateRunBody } from "@workspace/api-zod";
import { desc, eq } from "drizzle-orm";

const router: IRouter = Router();

router.get("/runs", async (req, res) => {
  try {
    const runs = await db.select().from(runsTable).orderBy(desc(runsTable.startedAt));
    res.json(runs.map(run => ({
      id: run.id,
      distanceKm: run.distanceKm,
      durationSeconds: run.durationSeconds,
      caloriesBurned: run.caloriesBurned,
      avgPaceMinPerKm: run.avgPaceMinPerKm,
      startedAt: run.startedAt.toISOString(),
      routePoints: run.routePoints ?? [],
      notes: run.notes ?? undefined,
    })));
  } catch (err) {
    req.log.error({ err }, "Failed to get runs");
    res.status(500).json({ error: "Failed to get runs" });
  }
});

router.post("/runs", async (req, res) => {
  try {
    const body = CreateRunBody.parse(req.body);
    const [run] = await db.insert(runsTable).values({
      distanceKm: body.distanceKm,
      durationSeconds: body.durationSeconds,
      caloriesBurned: body.caloriesBurned,
      avgPaceMinPerKm: body.avgPaceMinPerKm,
      startedAt: new Date(body.startedAt),
      routePoints: body.routePoints,
      notes: body.notes,
    }).returning();
    res.status(201).json({
      id: run.id,
      distanceKm: run.distanceKm,
      durationSeconds: run.durationSeconds,
      caloriesBurned: run.caloriesBurned,
      avgPaceMinPerKm: run.avgPaceMinPerKm,
      startedAt: run.startedAt.toISOString(),
      routePoints: run.routePoints ?? [],
      notes: run.notes ?? undefined,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to create run");
    res.status(400).json({ error: "Invalid run data" });
  }
});

router.get("/runs/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const [run] = await db.select().from(runsTable).where(eq(runsTable.id, id));
    if (!run) {
      res.status(404).json({ error: "Run not found" });
      return;
    }
    res.json({
      id: run.id,
      distanceKm: run.distanceKm,
      durationSeconds: run.durationSeconds,
      caloriesBurned: run.caloriesBurned,
      avgPaceMinPerKm: run.avgPaceMinPerKm,
      startedAt: run.startedAt.toISOString(),
      routePoints: run.routePoints ?? [],
      notes: run.notes ?? undefined,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get run");
    res.status(500).json({ error: "Failed to get run" });
  }
});

export default router;
