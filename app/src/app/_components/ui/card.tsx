/**
 * Reusable Card Component
 *
 * Glassmorphism-styled card used for dashboard statistics.
 * Features: soft glow accent, hover animation, responsive sizing.
 */

interface CardProps {
  title: string;
  value: string | number;
  icon: string;
  accentColor?: string;
}

export function Card({
  title,
  value,
  icon,
  accentColor = "#3B82F6",
}: CardProps) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-white/5 bg-[#1E293B]/80 p-6 shadow-lg backdrop-blur-md transition-all duration-300 hover:scale-[1.02] hover:border-white/10 hover:shadow-xl">
      {/* Gradient accent glow */}
      <div
        className="absolute -top-10 -right-10 h-24 w-24 rounded-full opacity-20 blur-2xl transition-opacity duration-300 group-hover:opacity-40"
        style={{ backgroundColor: accentColor }}
      />

      <div className="relative z-10">
        <div className="mb-3 text-3xl">{icon}</div>
        <p className="text-sm font-medium text-[#94A3B8]">{title}</p>
        <p className="mt-1 text-3xl font-bold text-[#F8FAFC]">{value}</p>
      </div>
    </div>
  );
}
