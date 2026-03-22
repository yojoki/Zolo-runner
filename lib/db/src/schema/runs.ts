import { pgTable, serial, real, integer, timestamp, text, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const runsTable = pgTable("runs", {
  id: serial("id").primaryKey(),
  distanceKm: real("distance_km").notNull(),
  durationSeconds: integer("duration_seconds").notNull(),
  caloriesBurned: integer("calories_burned").notNull(),
  avgPaceMinPerKm: real("avg_pace_min_per_km").notNull(),
  startedAt: timestamp("started_at").notNull(),
  routePoints: jsonb("route_points").$type<{ lat: number; lng: number }[]>(),
  notes: text("notes"),
});

export const insertRunSchema = createInsertSchema(runsTable).omit({ id: true });
export type InsertRun = z.infer<typeof insertRunSchema>;
export type Run = typeof runsTable.$inferSelect;
