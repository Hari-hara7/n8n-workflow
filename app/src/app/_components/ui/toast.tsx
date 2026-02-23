/**
 * Toast Notification System
 *
 * Provides a context-based toast notification system.
 * Supports success, error, and info toast types.
 * Toasts auto-dismiss after 4 seconds with slide-up animation.
 */
"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  type ReactNode,
} from "react";

type ToastType = "success" | "error" | "info";

interface Toast {
  id: number;
  message: string;
  type: ToastType;
}

interface ToastContextType {
  showToast: (message: string, type: ToastType) => void;
}

const ToastContext = createContext<ToastContextType | null>(null);

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = useCallback((message: string, type: ToastType) => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);

    // Auto-dismiss after 4 seconds
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}

      {/* Toast container - fixed bottom-right */}
      <div className="fixed right-6 bottom-6 z-50 flex flex-col gap-3">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`animate-slide-up rounded-xl border px-5 py-3 text-sm font-medium shadow-lg backdrop-blur-md transition-all ${
              toast.type === "success"
                ? "border-[#22C55E]/30 bg-[#22C55E]/20 text-[#22C55E]"
                : toast.type === "error"
                  ? "border-red-500/30 bg-red-500/20 text-red-400"
                  : "border-[#3B82F6]/30 bg-[#3B82F6]/20 text-[#3B82F6]"
            }`}
          >
            {toast.type === "success" && "✅ "}
            {toast.type === "error" && "❌ "}
            {toast.type === "info" && "ℹ️ "}
            {toast.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
