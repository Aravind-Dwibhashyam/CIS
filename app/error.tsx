"use client";
import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // In a real app, this would log to Sentry or Datadog
    console.error("Route segment error:", error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[50vh] px-4">
      <div className="bg-white border border-border p-6 rounded-lg shadow-sm max-w-md w-full text-center">
        <h2 className="text-text-primary text-lg font-semibold mb-2">
          Something went wrong
        </h2>
        <p className="text-text-muted text-sm mb-6">
          A UI component encountered an unexpected error.
        </p>
        <button onClick={reset} className="btn-primary w-full">
          Try again
        </button>
      </div>
    </div>
  );
}
