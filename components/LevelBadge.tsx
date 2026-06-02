import { LEVEL_COLORS } from "@/lib/types";

interface Props {
  code: string;       // "IC4"
  nativeCode?: string; // "L5", "E5", "SDE-II"
  size?: "sm" | "md";
}

export default function LevelBadge({ code, nativeCode, size = "md" }: Props) {
  const colors = LEVEL_COLORS[code] ?? LEVEL_COLORS["IC3"];
  const textSize = size === "sm" ? "text-[10px]" : "text-xs";

  return (
    <span className={`badge ${colors.bg} ${colors.text} ${colors.border} ${textSize} gap-1`}>
      <span className="font-semibold">{code}</span>
      {nativeCode && (
        <>
          <span className="opacity-40">·</span>
          <span className="font-mono opacity-80">{nativeCode}</span>
        </>
      )}
    </span>
  );
}
