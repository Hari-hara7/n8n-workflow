import { studyLogRouter } from "~/server/api/routers/studyLog";
import { createCallerFactory, createTRPCRouter } from "~/server/api/trpc";

/**
 * Primary tRPC router for PrepPulse.
 *
 * All routers added in /api/routers should be manually added here.
 */
export const appRouter = createTRPCRouter({
  studyLog: studyLogRouter,
});

// Export type definition of API
export type AppRouter = typeof appRouter;

/**
 * Create a server-side caller for the tRPC API.
 * @example
 * const trpc = createCaller(createContext);
 * const res = await trpc.studyLog.getDashboardStats({ userId: "..." });
 */
export const createCaller = createCallerFactory(appRouter);
