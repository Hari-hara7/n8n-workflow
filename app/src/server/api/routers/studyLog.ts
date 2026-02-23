/**
 * Study Log Router
 *
 * Handles all study log operations including:
 * - Creating study logs (with n8n webhook integration)
 * - Fetching dashboard statistics (streak, weekly hours, etc.)
 * - Getting recent study logs
 * - Getting or creating a demo user
 *
 * n8n Integration:
 * When a study log is created, a POST request is sent to the n8n webhook URL.
 * This triggers the Daily Accountability Reminder workflow:
 *   Webhook → IF (completed == false) → Wait (until 9 PM) → Gmail (send reminder)
 */
import { z } from "zod";

import { createTRPCRouter, publicProcedure } from "~/server/api/trpc";
import { env } from "~/env";
import { calculateStreak } from "~/lib/streak";

// Available study topics for placement preparation
const TOPICS = ["DSA", "DBMS", "OS", "Aptitude"] as const;

export const studyLogRouter = createTRPCRouter({
  /**
   * Get or create a demo user.
   * In production, this would be replaced with proper authentication.
   */
  getOrCreateDemoUser: publicProcedure.query(async ({ ctx }) => {
    const email = "hariharanath247@gmail.com";
    let user = await ctx.db.user.findUnique({ where: { email } });
    if (!user) {
      user = await ctx.db.user.create({ data: { email } });
    }
    return user;
  }),

  /**
   * Create a new study log entry.
   *
   * After saving to the database, triggers the n8n webhook to enable:
   * - Daily accountability reminders (if task not completed)
   * - The webhook sends: { userId, topic, completed, email }
   */
  create: publicProcedure
    .input(
      z.object({
        userId: z.string(),
        topic: z.enum(TOPICS),
        hours: z.number().positive(),
        completed: z.boolean(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      // Save study log to database
      const studyLog = await ctx.db.studyLog.create({
        data: {
          userId: input.userId,
          topic: input.topic,
          hours: input.hours,
          completed: input.completed,
        },
        include: { user: true },
      });

      // ──────────────────────────────────────────────────
      // n8n Webhook Integration: Daily Accountability
      //
      // Sends study log data to n8n webhook which triggers:
      // 1. IF Node → checks if completed == false
      // 2. Wait Node → waits until 9 PM same day
      // 3. Gmail Node → sends reminder email
      // ──────────────────────────────────────────────────
      try {
        const webhookResponse = await fetch(env.N8N_WEBHOOK_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId: studyLog.userId,
            topic: studyLog.topic,
            completed: studyLog.completed,
            email: studyLog.user.email,
          }),
        });

        if (!webhookResponse.ok) {
          console.error(
            `n8n webhook returned status ${webhookResponse.status}`,
          );
        }
      } catch (error) {
        console.error("Failed to trigger n8n webhook:", error);
      }

      return studyLog;
    }),

  /**
   * Get dashboard statistics for a user.
   *
   * Returns:
   * - streak: consecutive completed days
   * - totalHoursThisWeek: sum of hours in the last 7 days
   * - completedTasks: count of completed tasks this week
   * - missedTasks: count of incomplete tasks this week
   */
  getDashboardStats: publicProcedure
    .input(z.object({ userId: z.string() }))
    .query(async ({ ctx, input }) => {
      const now = new Date();
      const weekAgo = new Date(now);
      weekAgo.setDate(weekAgo.getDate() - 7);

      // Fetch all logs for streak calculation
      const allLogs = await ctx.db.studyLog.findMany({
        where: { userId: input.userId },
        orderBy: { createdAt: "desc" },
      });

      // Fetch this week's logs for weekly stats
      const weeklyLogs = await ctx.db.studyLog.findMany({
        where: {
          userId: input.userId,
          createdAt: { gte: weekAgo },
        },
      });

      // Calculate streak using utility function
      const streak = calculateStreak(allLogs);

      // Aggregate weekly statistics
      const totalHoursThisWeek = weeklyLogs.reduce(
        (sum, log) => sum + log.hours,
        0,
      );
      const completedTasks = weeklyLogs.filter((log) => log.completed).length;
      const missedTasks = weeklyLogs.filter((log) => !log.completed).length;

      return {
        streak,
        totalHoursThisWeek,
        completedTasks,
        missedTasks,
      };
    }),

  /**
   * Get recent study logs for display in the dashboard.
   * Returns the 10 most recent logs ordered by date.
   */
  getRecentLogs: publicProcedure
    .input(z.object({ userId: z.string() }))
    .query(async ({ ctx, input }) => {
      return ctx.db.studyLog.findMany({
        where: { userId: input.userId },
        orderBy: { createdAt: "desc" },
        take: 10,
      });
    }),
});
