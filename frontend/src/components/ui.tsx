export const VERDICT: Record<string, { label: string; cls: string; dot: string }> = {
  ALLOW: { label: "ALLOW", cls: "bg-emerald-500/10 text-emerald-300 border-emerald-500/30", dot: "bg-emerald-400" },
  REDACT: { label: "REDACT", cls: "bg-amber-500/10 text-amber-300 border-amber-500/30", dot: "bg-amber-400" },
  DENY: { label: "DENY", cls: "bg-rose-500/10 text-rose-300 border-rose-500/30", dot: "bg-rose-400" },
};

export function VerdictPill({ verdict }: { verdict?: string }) {
  const v = VERDICT[verdict || "ALLOW"] || VERDICT.ALLOW;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-semibold tracking-wide ${v.cls}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${v.dot}`} />
      {v.label}
    </span>
  );
}

export function Meter({ value, tone = "cyan" }: { value: number; tone?: "cyan" | "emerald" | "amber" | "rose" }) {
  const tones: Record<string, string> = {
    cyan: "bg-cyan-400",
    emerald: "bg-emerald-400",
    amber: "bg-amber-400",
    rose: "bg-rose-400",
  };
  const pct = Math.max(0, Math.min(100, Math.round(value * 100)));
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
      <div className={`h-full rounded-full ${tones[tone]}`} style={{ width: `${pct}%` }} />
    </div>
  );
}