/**
 * Weekly Report API Route
 *
 * GET /api/weekly-report
 *
 * This endpoint is called by the n8n Weekly Performance Report workflow:
 *   Cron (Sunday 8 PM) → HTTP Request (this endpoint) → Function (format) → Gmail
 *
 * Returns JSON:
 * {
 *   totalHours: number,
 *   completedDays: number,
 *   missedDays: number
 * }
 *
 * Logic:
 * 1. Get the current user (demo user for now)
 * 2. Fetch study logs from the last 7 days
 * 3. Calculate totalHours, completedDays, missedDays
 */
import { NextResponse } from "next/server";
import { db } from "~/server/db";

export async function GET() {
  try {
    // Get the first user (demo user)
    // In production, this would use authentication
    const user = await db.user.findFirst();

    if (!user) {
      return NextResponse.json({ error: "No user found" }, { status: 404 });
    }

    const now = new Date();
    const weekAgo = new Date(now);
    weekAgo.setDate(weekAgo.getDate() - 7);

    // Fetch all study logs from the last 7 days
    const weeklyLogs = await db.studyLog.findMany({
      where: {
        userId: user.id,
        createdAt: { gte: weekAgo },
      },
    });

    // Calculate total study hours
    const totalHours = weeklyLogs.reduce((sum, log) => sum + log.hours, 0);

    // Count unique days with at least one completed task
    const completedDays = new Set(
      weeklyLogs
        .filter((log) => log.completed)
        .map((log) => log.createdAt.toISOString().split("T")[0]),
    ).size;

    // 7 days minus completed days = missed days
    const missedDays = 7 - completedDays;

    return NextResponse.json({
      totalHours,
      completedDays,
      missedDays,
    });
  } catch (error) {
    console.error("Weekly report error:", error);
    return NextResponse.json(
      { error: "Failed to generate weekly report" },
      { status: 500 },
    );
  }
}
