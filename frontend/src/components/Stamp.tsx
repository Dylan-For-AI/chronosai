const CFG: Record<string, { color: string; top: string; center: string }> = {
  ALLOW: { color: "#2D5F3F", top: "CERTIFIED", center: "VERIFIED" },
  REDACT: { color: "#B45309", top: "CERTIFIED", center: "REDACTED" },
  DENY: { color: "#A61E1E", top: "REJECTED", center: "UNGROUNDED" },
};

export default function Stamp({ verdict, size = 76 }: { verdict?: string; size?: number }) {
  const c = CFG[verdict || "ALLOW"] || CFG.ALLOW;
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} style={{ transform: "rotate(-7deg)" }}>
      <ellipse cx="50" cy="50" rx="46" ry="32" fill="none" stroke={c.color} strokeWidth="2.4" />
      <ellipse cx="50" cy="50" rx="40" ry="26" fill="none" stroke={c.color} strokeWidth="0.7" />
      <text x="50" y="46" textAnchor="middle" fontFamily="'IBM Plex Mono', monospace"
        fontSize="11" fontWeight="700" letterSpacing="1.5" fill={c.color}>{c.center}</text>
      <text x="50" y="59" textAnchor="middle" fontFamily="'IBM Plex Mono', monospace"
        fontSize="5.5" letterSpacing="1.5" fill={c.color}>{c.top}</text>
    </svg>
  );
}