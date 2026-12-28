import Stamp from "./Stamp";

function archiveDate(ts: string) {
  const d = new Date(ts);
  if (isNaN(d.getTime())) return "";
  const months = ["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"];
  return `${String(d.getUTCDate()).padStart(2,"0")} ${months[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

export default function SourcesPanel({ message }: { message: any }) {
  if (!message) {
    return (
      <div className="flex h-full flex-col items-center justify-center text-center">
        <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#7A7261]">AWAITING QUERY</div>
        <p className="mt-2 max-w-[200px] text-[11.5px] leading-relaxed text-[#4A4438]">
          Run an examination to inspect the Certificate of Verification and the evidence exhibits.
        </p>
      </div>
    );
  }
  if (message.error) {
    return (
      <div className="rounded-sm border border-[#A61E1E] bg-[rgba(166,30,30,0.06)] p-3 text-[11.5px] text-[#A61E1E]">
        Request blocked before retrieval. Check backend logs.
      </div>
    );
  }
  const s = message.security || {};
  const sources = message.sources || [];
  const g = s.grounding_pass_rate ?? 0;

  return (
    <div className="space-y-4">
      <div className="cert">
        <div className="cert-header">CERTIFICATE OF VERIFICATION</div>

        <div className="mt-2.5">
          <div className="cert-field">
            <span className="cert-field-label">Grounding</span>
            <span className="cert-field-dots" />
            <span className="cert-field-value tabular">{Math.round(g * 100)}%</span>
          </div>
          <div className="cert-field">
            <span className="cert-field-label">Violations</span>
            <span className="cert-field-dots" />
            <span className="cert-field-value tabular">{s.absolute_k_violations ?? 0}</span>
          </div>
          <div className="cert-field">
            <span className="cert-field-label">Injection</span>
            <span className="cert-field-dots" />
            <span className="cert-field-value tabular">{(s.injection_score ?? 0).toFixed(2)}</span>
          </div>
          <div className="cert-field">
            <span className="cert-field-label">Dropped</span>
            <span className="cert-field-dots" />
            <span className="cert-field-value tabular">{s.dropped_chunks ?? 0}</span>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-center">
          <Stamp verdict={s.verdict} size={82} />
        </div>

        <div className="cert-footer">CHRONOSAI · {archiveDate(new Date().toISOString())}</div>
      </div>

      {s.injection_blocked && (
        <div className="injection-banner">
          <span className="shrink-0 font-mono text-[10px] font-bold tracking-wider">⚠ REJECTED</span>
          <span className="flex-1">
            <span className="font-mono text-[10px] font-bold tracking-wider">
              EXHIBIT{(s.dropped_chunks ?? 1) > 1 ? "S" : ""} REJECTED
            </span>{" "}
            — Indirect prompt injection removed before LLM context.
          </span>
        </div>
      )}

      <div>
        <div className="mb-2 flex items-center justify-between">
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#7A7261]">EVIDENCE EXHIBITS</span>
          <span className="font-mono text-[10px] text-[#7A7261]">{sources.length}</span>
        </div>
        {sources.length === 0 ? (
          <p className="text-[11px] text-[#7A7261]">No evidence retrieved.</p>
        ) : (
          <ul className="space-y-2">
            {sources.map((src: any, i: number) => (
              <li key={i} className="exhibit fade-in" style={{ animationDelay: `${i * 60}ms` }}>
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="exhibit-stamp">EXHIBIT E{String(i + 1).padStart(2, "0")}</span>
                  <span className="tabular font-mono text-[10px] text-[#4A4438]">
                    COS {(src.similarity || 0).toFixed(2)}
                  </span>
                </div>
                <p className="text-[11px] leading-relaxed text-[#1E1B16] line-clamp-4">{src.chunk_text}</p>
                <div className="mt-1.5 font-mono text-[9.5px] text-[#7A7261]">
                  {archiveDate(src.recorded_at)}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}