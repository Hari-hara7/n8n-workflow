
"use client";

import { api } from "~/trpc/react";
import { Card } from "./ui/card";

interface DashboardStatsProps {
  userId: string;
}

export function DashboardStats({ userId }: DashboardStatsProps) {
  const { data, isLoading } = api.studyLog.getDashboardStats.useQuery({
    userId,
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-36 animate-pulse rounded-2xl bg-[#1E293B]/50"
          />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
      <Card
        title="Current Streak"
        value={data?.streak ?? 0}
        icon="🔥"
        accentColor="#F59E0B"
      />
      <Card
        title="Weekly Hours"
        value={data?.totalHoursThisWeek?.toFixed(1) ?? "0"}
        icon="⏱"
        accentColor="#3B82F6"
      />
      <Card
        title="Completed Tasks"
        value={data?.completedTasks ?? 0}
        icon="✅"
        accentColor="#22C55E"
      />
      <Card
        title="Missed Tasks"
        value={data?.missedTasks ?? 0}
        icon="❌"
        accentColor="#EF4444"
      />
    </div>
  );
}
