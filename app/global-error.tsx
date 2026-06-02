"use client";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en" className={inter.className}>
      <body className="bg-surface text-text-primary min-h-screen flex items-center justify-center p-4">
        <div className="bg-white border border-border p-8 rounded-lg shadow-sm max-w-lg w-full">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded bg-accent-rose flex items-center justify-center text-white font-bold">
              !
            </div>
            <h1 className="text-xl font-semibold">Critical Application Error</h1>
          </div>
          <p className="text-text-secondary text-sm mb-6">
            The application crashed at the root level. Our team has been notified.
          </p>
          <div className="bg-slate-50 border border-border rounded p-3 mb-6 overflow-x-auto text-xs font-mono text-slate-600">
            {error.message || "Unknown error occurred"}
            {error.digest && <div className="mt-2 opacity-50">Digest: {error.digest}</div>}
          </div>
          <button onClick={() => reset()} className="btn-primary">
            Attempt Recovery
          </button>
        </div>
      </body>
    </html>
  );
}
