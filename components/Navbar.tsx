"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Navbar() {
  const pathname = usePathname();

  return (
    <nav className="sticky top-0 z-50 bg-surface-1 border-b border-border">
      <div className="max-w-screen-2xl mx-auto px-4 flex items-center justify-between h-12">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <div className="w-5 h-5 rounded bg-accent-blue flex items-center justify-center">
              <span className="text-white text-xs font-bold">C</span>
            </div>
            <span className="text-text-primary font-semibold text-sm tracking-tight">CIS</span>
            <span className="text-text-muted text-xs hidden sm:block">
              Compensation Intelligence
            </span>
          </div>
        </div>

        {/* Nav links */}
        <div className="flex items-center gap-1">
          <Link
            href="/"
            className={`px-3 py-1.5 rounded text-sm transition-colors duration-150 ${
              pathname === "/"
                ? "bg-surface-2 text-text-primary font-medium"
                : "text-text-secondary hover:text-text-primary hover:bg-surface-2"
            }`}
          >
            Salary Table
          </Link>
          <Link
            href="/compare"
            className={`px-3 py-1.5 rounded text-sm transition-colors duration-150 ${
              pathname === "/compare"
                ? "bg-surface-2 text-text-primary font-medium"
                : "text-text-secondary hover:text-text-primary hover:bg-surface-2"
            }`}
          >
            Compare
          </Link>
        </div>

        {/* Badge */}
        <div className="hidden sm:flex items-center gap-2">
          <span className="badge bg-emerald-950 text-emerald-400 border-emerald-800 text-xs">
            Live
          </span>
          <span className="text-text-muted text-xs">Hackathon Track C</span>
        </div>
      </div>
    </nav>
  );
}
