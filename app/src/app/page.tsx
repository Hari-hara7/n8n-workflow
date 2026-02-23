/**
 * PrepPulse Dashboard Page
 *
 * Main page that displays:
 * - Motivational header with gradient banner
 * - Dashboard stats grid (Streak, Weekly Hours, Completed, Missed)
 * - Add Study Log form
 *
 * Uses server-side data fetching via tRPC for hydration.
 * Demo user is automatically created on first visit.
 */
import { api, HydrateClient } from "~/trpc/server";
import { DashboardStats } from "./_components/dashboard-stats";
import { StudyLogForm } from "./_components/study-log-form";

export default async function Home() {
  // Get or create demo user (in production, use authentication)
  const user = await api.studyLog.getOrCreateDemoUser();

  // Prefetch dashboard stats for client-side hydration
  void api.studyLog.getDashboardStats.prefetch({ userId: user.id });

  return (
    <HydrateClient>
      <main className="min-h-screen bg-[#0F172A]">
        {/* ─── Gradient Header Banner ─── */}
        <div className="relative overflow-hidden">
          {/* Background gradients */}
          <div className="absolute inset-0 bg-gradient-to-br from-[#3B82F6]/20 via-[#0F172A] to-[#22C55E]/10" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#3B82F6]/10 via-transparent to-transparent" />

          {/* Decorative blur circles */}
          <div className="absolute top-10 left-1/4 h-72 w-72 rounded-full bg-[#3B82F6]/5 blur-3xl" />
          <div className="absolute top-20 right-1/4 h-96 w-96 rounded-full bg-[#22C55E]/5 blur-3xl" />

          <div className="relative mx-auto max-w-6xl px-6 pt-16 pb-12 text-center">
            <h1 className="text-5xl font-extrabold tracking-tight text-[#F8FAFC] sm:text-6xl">
              Prep<span className="text-[#3B82F6]">Pulse</span>
            </h1>
            <p className="mt-4 text-xl text-[#94A3B8]">
              Consistency Builds Careers 🚀
            </p>
            <p className="mt-2 text-sm text-[#475569]">
              Track your placement preparation • Powered by n8n automation
            </p>
          </div>
        </div>

        {/* ─── Dashboard Content ─── */}
        <div className="mx-auto max-w-6xl px-6 pb-16">
          {/* Stats Cards Grid */}
          <section className="mb-10">
            <DashboardStats userId={user.id} />
          </section>

          {/* Study Log Form */}
          <section className="mx-auto max-w-lg">
            <StudyLogForm userId={user.id} />
          </section>
        </div>

        {/* ─── Footer ─── */}
        <footer className="border-t border-white/5 py-6 text-center text-sm text-[#475569]">
          PrepPulse © {new Date().getFullYear()} • Built with T3 Stack + n8n
        </footer>
      </main>
    </HydrateClient>
  );
}
