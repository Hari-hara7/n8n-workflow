/**
 * Streak Calculation Utility
 *
 * Calculates the current streak of consecutive days where the user
 * completed at least one study task. Used in the dashboard to display
 * the "Current Streak" card.
 *
 * Logic:
 * 1. Group study logs by date (YYYY-MM-DD)
 * 2. A day is "completed" if ANY log on that day has completed = true
 * 3. Sort dates descending (most recent first)
 * 4. Count consecutive completed days starting from today/yesterday
 */

interface StudyLogForStreak {
  completed: boolean;
  createdAt: Date;
}

export function calculateStreak(logs: StudyLogForStreak[]): number {
  if (logs.length === 0) return 0;

  // Group logs by date string (YYYY-MM-DD)
  const completedByDate = new Map<string, boolean>();

  for (const log of logs) {
    const dateKey = log.createdAt.toISOString().split("T")[0]!;
    const existing = completedByDate.get(dateKey);
    // A day counts as completed if ANY log that day is completed
    if (existing === undefined || log.completed) {
      completedByDate.set(dateKey, existing === true || log.completed);
    }
  }

  // Sort dates in descending order (most recent first)
  const sortedDates = Array.from(completedByDate.entries()).sort(([a], [b]) =>
    b.localeCompare(a),
  );

  let streak = 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let expectedDate = new Date(today);

  for (const [dateStr, completed] of sortedDates) {
    const logDate = new Date(dateStr + "T00:00:00");

    // Calculate the difference in days
    const diffDays = Math.round(
      (expectedDate.getTime() - logDate.getTime()) / (1000 * 60 * 60 * 24),
    );

    // Allow starting from today or yesterday
    if (streak === 0 && diffDays > 1) break;
    if (streak > 0 && diffDays > 1) break;

    // If the day wasn't completed, streak breaks
    if (!completed) break;

    streak++;
    // Move expected date to the previous day
    expectedDate = new Date(logDate);
    expectedDate.setDate(expectedDate.getDate() - 1);
    // Adjust expectedDate to be the logDate minus one day for next iteration
    expectedDate = logDate;
  }

  return streak;
}
