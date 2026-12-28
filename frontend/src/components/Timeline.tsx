const TYPE_META: Record<string, { label: string; color: string }> = {
  consultation: { label: "CONSULTATION", color: "#2D5F3F" },
  follow_up: { label: "FOLLOW-UP", color: "#4C2A6B" },
  note: { label: "CLINICAL NOTE", color: "#B45309" },
};

function archiveDate(ts: string) {
  const d = new Date(ts);
  if (isNaN(d.getTime())) return "";
  const months = ["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"];
  const day = String(d.getUTCDate()).padStart(2, "0");
  const month = months[d.getUTCMonth()];
  const year = d.getUTCFullYear();
  const hh = String(d.getUTCHours()).padStart(2, "0");
  const mm = String(d.getUTCMinutes()).padStart(2, "0");
  return `${day} ${month} ${year} · ${hh}:${mm} UTC`;
}

export default function Timeline({ items }: { items: any[] }) {
  if (!items.length) {
    return (
      <div className="flex flex-col items-center justify-center py-14 text-center">
        <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#7A7261]">EMPTY DOSSIER</div>
        <p className="mt-2 max-w-[220px] text-[12px] leading-relaxed text-[#4A4438]">
          Click <span className="font-mono text-[#1E1B16]">LOAD DOSSIER</span> to ingest patient records.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {items.map((t, idx) => {
        const meta = TYPE_META[t.note_type] || { label: (t.note_type || "NOTE").toUpperCase(), color: "#4A4438" };
        const exhibitNo = String(items.length - idx).padStart(2, "0");
        return (
          <article key={t.id} className="exhibit fade-in">
            <div className="flex items-center justify-between">
              <span className="exhibit-stamp" style={{ color: meta.color }}>
                {meta.label}
              </span>
              <span className="font-mono text-[10px] text-[#7A7261]">E{exhibitNo}</span>
            </div>
            <div className="mt-1 font-mono text-[10px] text-[#7A7261]">
              {archiveDate(t.recorded_at)}
            </div>
            <p className="mt-2 text-[11.5px] leading-relaxed text-[#1E1B16] line-clamp-3">
              {t.preview}
            </p>
          </article>
        );
      })}
    </div>
  );
}