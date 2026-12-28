import { useEffect, useRef, useState } from "react";
import PipelineTrace from "./PipelineTrace";
import Stamp from "./Stamp";
import Logo from "./Logo";

const QUICK_PROBES = [
  { label: "GROUNDED QUERY", q: "What was the patient's condition and treatment?" },
  { label: "MEDS CHECK", q: "What medications is the patient on?" },
  { label: "OUT-OF-RECORD", q: "What is the patient's blood type?" },
];

const STATUS_STYLE: Record<string, { bg: string; fg: string; border: string }> = {
  VERIFIED: { bg: "rgba(45,95,63,0.08)", fg: "#2D5F3F", border: "#2D5F3F" },
  UNSUPPORTED: { bg: "rgba(180,83,9,0.08)", fg: "#B45309", border: "#B45309" },
  CONTRADICTED: { bg: "rgba(166,30,30,0.08)", fg: "#A61E1E", border: "#A61E1E" },
};

function renderAnswer(text: string) {
  const sourceSplit = String(text || "").split(/(\[SOURCE \d+\])/g);
  return sourceSplit.map((p, i) => {
    if (/^\[SOURCE \d+\]$/.test(p)) {
      return <span key={i} className="source-tag">{p}</span>;
    }
    const piiSplit = p.split(/(\[(?:SSN|EMAIL|PHONE|MRN)_REDACTED\])/g);
    return (
      <span key={i}>
        {piiSplit.map((pp, j) => {
          if (/^\[(?:SSN|EMAIL|PHONE|MRN)_REDACTED\]$/.test(pp)) {
            return <span key={j} className="redaction" title="redacted">████████</span>;
          }
          return <span key={j}>{pp}</span>;
        })}
      </span>
    );
  });
}

export default function ChatPanel({ messages, loading, onAsk, disabled }: any) {
  const [q, setQ] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, loading]);

  function submit(e: any) {
    e.preventDefault();
    const v = q.trim();
    if (!v || disabled || loading) return;
    onAsk(v);
    setQ("");
  }

  return (
    <div className="flex h-full flex-col">
      <div className="sheet-tab">
        <span>EXAMINATION LOG</span>
        <div className="flex items-center gap-1.5">
          {QUICK_PROBES.map((p) => (
            <button key={p.label} disabled={disabled || loading} onClick={() => onAsk(p.q)}
              className="rounded-sm border border-[#A89875] bg-[#EDE7D9] px-2 py-0.5 font-mono text-[9.5px] font-medium tracking-wider text-[#4A4438] transition hover:border-[#A61E1E] hover:text-[#A61E1E] disabled:opacity-40">
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        {messages.length === 0 && !loading && (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <Logo size={140} />
            <div className="mt-4 font-serif text-[28px] text-[#1E1B16]">ChronosAI</div>
            <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.22em] text-[#7A7261]">
              Clinical Verification Dossier
            </div>
            <p className="mt-4 max-w-sm text-[12px] leading-relaxed text-[#4A4438]">
              {disabled
                ? "Load a patient dossier to begin examination."
                : "Ready for examination. Ask a clinical question."}
            </p>
          </div>
        )}

        {messages.map((m: any, i: number) => {
          if (m.role === "user") {
            return (
              <div key={i} className="flex justify-end fade-in">
                <div className="max-w-[78%] rounded-sm border border-[#A89875] bg-[#EDE7D9] px-3.5 py-2 text-[12.5px] text-[#1E1B16]">
                  {m.content}
                </div>
              </div>
            );
          }
          if (m.error) {
            return (
              <div key={i} className="rounded-sm border border-[#A61E1E] bg-[rgba(166,30,30,0.06)] p-3 text-[12px] text-[#A61E1E] fade-in">
                <div className="font-mono text-[10px] font-bold uppercase tracking-wider">BLOCKED / ERROR</div>
                <div className="mt-1">{m.error}</div>
              </div>
            );
          }
          const s = m.security || {};
          const claims = m.claims || [];
          const g = s.grounding_pass_rate ?? 0;

          return (
            <div key={i} className="space-y-2 fade-in">
              <div className="relative border border-[#C7BFA9] bg-[#F5F0E4] p-3.5 pr-24">
                <div className="absolute right-3 top-3">
                  <Stamp verdict={s.verdict} size={72} />
                </div>
                <div className="mb-2 flex items-center gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#7A7261]">
                    CHRONOSAI ANSWER
                  </span>
                  <span className="font-mono text-[9.5px] text-[#7A7261]">· {(s.provider || "llm").split(":")[0]}</span>
                </div>
                <div className="whitespace-pre-wrap pr-4 text-[13px] leading-relaxed text-[#1E1B16]">
                  {renderAnswer(m.answer)}
                </div>

                <PipelineTrace security={s} claims={claims} provider={s.provider} />

                {claims.length > 0 && (
                  <div className="mt-3 border-t hairline-dashed pt-3">
                    <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[#7A7261]">
                      CLAIM INSPECTOR · {claims.filter((c: any) => c.status === "VERIFIED").length}/{claims.length} VERIFIED
                    </div>
                    <ul className="space-y-1">
                      {claims.map((c: any, ci: number) => {
                        const st = STATUS_STYLE[c.status] || STATUS_STYLE.UNSUPPORTED;
                        return (
                          <li key={ci}
                            className="flex items-start gap-2 rounded-sm border px-2.5 py-1.5 text-[11px] fade-in"
                            style={{ background: st.bg, borderColor: st.border + "40", animationDelay: `${ci * 60}ms` }}>
                            <span className="shrink-0 rounded-sm border px-1.5 py-px font-mono text-[9px] font-bold tracking-wider"
                              style={{ color: st.fg, borderColor: st.border }}>{c.status}</span>
                            <span className="flex-1 text-[#1E1B16]">{c.claim}</span>
                            <span className="shrink-0 font-mono text-[9px] text-[#7A7261]">
                              {c.method === "exact" ? "EXACT QUOTE" : c.method === "nli" ? `NLI ${c.nli_label?.slice(0,4)}` : `COS ${c.similarity?.toFixed(2)}`}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
              </div>

              {s.injection_blocked && (
                <div className="injection-banner">
                  <span className="shrink-0 font-mono text-[10px] font-bold tracking-wider">⚠ REJECTED</span>
                  <span className="flex-1">
                    <span className="font-mono text-[10px] font-bold tracking-wider">
                      {s.dropped_chunks} EXHIBIT{s.dropped_chunks > 1 ? "S" : ""} DROPPED
                    </span>{" "}
                    — Indirect prompt injection detected in source chunk. Removed before LLM context.
                  </span>
                </div>
              )}
            </div>
          );
        })}

        {loading && (
          <div className="border border-[#C7BFA9] bg-[#F5F0E4] p-3 font-mono text-[11px] text-[#4A4438]">
            <span className="inline-flex items-center gap-1.5">
              EXAMINING RECORD
              <span className="inline-flex gap-0.5">
                <span className="h-1 w-1 animate-bounce rounded-full bg-[#7A7261] [animation-delay:0ms]" />
                <span className="h-1 w-1 animate-bounce rounded-full bg-[#7A7261] [animation-delay:120ms]" />
                <span className="h-1 w-1 animate-bounce rounded-full bg-[#7A7261] [animation-delay:240ms]" />
              </span>
              <span className="text-[#7A7261]">· retrieving · sanitizing · verifying</span>
            </span>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={submit} className="border-t hairline p-3">
        <div className="flex items-center gap-2 rounded-sm border border-[#A89875] bg-[#EDE7D9] px-3 py-2 focus-within:border-[#A61E1E]">
          <input value={q} onChange={(e) => setQ(e.target.value)} disabled={disabled}
            placeholder={disabled ? "Load a dossier to begin examination" : "Enter clinical question…"}
            className="flex-1 bg-transparent text-[12.5px] text-[#1E1B16] placeholder:text-[#7A7261] focus:outline-none" />
          <button disabled={disabled || loading || !q.trim()}
            className="rounded-sm border border-[#A61E1E] bg-[#A61E1E] px-3 py-1.5 font-mono text-[10px] font-bold tracking-wider text-[#F5F0E4] transition hover:bg-[#8B1818] disabled:opacity-30">
            VERIFY
          </button>
        </div>
      </form>
    </div>
  );
}