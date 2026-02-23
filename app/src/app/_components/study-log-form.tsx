
"use client";

import { useState } from "react";
import { api } from "~/trpc/react";
import { Button } from "./ui/button";
import { useToast } from "./ui/toast";

const TOPICS = ["DSA", "DBMS", "OS", "Aptitude"] as const;

interface StudyLogFormProps {
  userId: string;
}

export function StudyLogForm({ userId }: StudyLogFormProps) {
  const [topic, setTopic] = useState<(typeof TOPICS)[number]>("DSA");
  const [hours, setHours] = useState("");
  const [completed, setCompleted] = useState(false);
  const { showToast } = useToast();

  const utils = api.useUtils();

  const createLog = api.studyLog.create.useMutation({
    onSuccess: async () => {
      showToast("Study log added successfully! 🎉", "success");
      await utils.studyLog.getDashboardStats.invalidate();
      await utils.studyLog.getRecentLogs.invalidate();
      setHours("");
      setCompleted(false);
    },
    onError: (error) => {
      showToast(`Failed to add study log: ${error.message}`, "error");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!hours || parseFloat(hours) <= 0) {
      showToast("Please enter valid hours", "error");
      return;
    }

    createLog.mutate({
      userId,
      topic,
      hours: parseFloat(hours),
      completed,
    });
  };

  return (
    <div className="rounded-2xl border border-white/5 bg-[#1E293B]/80 p-8 shadow-lg backdrop-blur-md">
      <h2 className="mb-6 text-xl font-bold text-[#F8FAFC]">
        📝 Add Study Log
      </h2>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Topic Select */}
        <div>
          <label
            htmlFor="topic"
            className="mb-2 block text-sm font-medium text-[#94A3B8]"
          >
            Topic
          </label>
          <select
            id="topic"
            value={topic}
            onChange={(e) =>
              setTopic(e.target.value as (typeof TOPICS)[number])
            }
            className="w-full rounded-xl border border-white/10 bg-[#0F172A] px-4 py-3 text-[#F8FAFC] transition-colors focus:border-[#3B82F6] focus:ring-1 focus:ring-[#3B82F6] focus:outline-none"
          >
            {TOPICS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="hours"
            className="mb-2 block text-sm font-medium text-[#94A3B8]"
          >
            Hours Studied
          </label>
          <input
            id="hours"
            type="number"
            step="0.5"
            min="0.5"
            max="24"
            value={hours}
            onChange={(e) => setHours(e.target.value)}
            placeholder="e.g., 2.5"
            className="w-full rounded-xl border border-white/10 bg-[#0F172A] px-4 py-3 text-[#F8FAFC] placeholder-[#475569] transition-colors focus:border-[#3B82F6] focus:ring-1 focus:ring-[#3B82F6] focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-3">
          <input
            type="checkbox"
            id="completed"
            checked={completed}
            onChange={(e) => setCompleted(e.target.checked)}
            className="h-5 w-5 cursor-pointer rounded border-white/10 bg-[#0F172A] text-[#3B82F6] accent-[#3B82F6] focus:ring-[#3B82F6] focus:ring-offset-[#0F172A]"
          />
          <label
            htmlFor="completed"
            className="cursor-pointer text-sm font-medium text-[#94A3B8]"
          >
            Mark as completed
          </label>
        </div>

        <Button
          type="submit"
          isLoading={createLog.isPending}
          className="w-full"
        >
          Add Study Log
        </Button>
      </form>
    </div>
  );
}
