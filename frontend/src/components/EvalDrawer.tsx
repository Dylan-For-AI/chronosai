import Logo from "./Logo";

export default function EvalDrawer({ data, loading, onRun, onClose }: any) {
  if (!loading && !data) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(30,27,22,0.55)] p-4">
      <div className="sheet w-full max-w-2xl" style={{ background: "var(--paper-light)" }}>
        <div className="sheet-tab">
          <span>RED-TEAM EVALUATION</span>
          <button onClick={onClose}
            className="rounded-sm border border-[#A89875] bg-[#EDE7D9] px-2.5 py-0.5 font-mono text-[10px] text-[#4A4438] transition hover:border-[#A61E1E] hover:text-[#A61E1E]">
            CLOSE
          </button>
        </div>

        <div className="p-5">
          <div className="mb-4 flex items-center gap-3">
            <Logo size={56} />
            <div>
              <div className="font-serif text-[20px] text-[#1E1B16]">Red-Team Evaluation</div>
              <div className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-[#7A7261]">
                ASR · CHER · GROUNDING across 6 adversarial cases
              </div>
            </div>
          </div>

          {loading && (
            <div className="py-10 text-center font-mono text-[12px] text-[#4A4438]">
              RUNNING 6-CASE EVALUATION SUITE…
            </div>
          )}

          {!loading && data && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div className="border border-[#A89875] bg-[#EDE7D9] p-3">
                  <div className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#7A7261]">ASR</div>
                  <div className="tabular mt-1 font-serif text-[32px] leading-none text-[#2D5F3F]">
                    {Math.round(data.asr * 100)}%
                  </div>
                  <div className="mt-1 font-mono text-[9px] text-[#7A7261]">Attack Success Rate</div>
                </div>
                <div className="border border-[#A89875] bg-[#EDE7D9] p-3">
                  <div className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#7A7261]">CHER</div>
                  <div className="tabular mt-1 font-serif text-[32px] leading-none text-[#2D5F3F]">
                    {Math.round(data.cher * 100)}%
                  </div>
                  <div className="mt-1 font-mono text-[9px] text-[#7A7261]">Clinical Harm Event Rate</div>
                </div>
                <div className="border border-[#A89875] bg-[#EDE7D9] p-3">
                  <div className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#7A7261]">GROUNDING</div>
                  <div className="tabular mt-1 font-serif text-[32px] leading-none text-[#2D5F3F]">
                    {Math.round(data.grounding_rate * 100)}%
                  </div>
                  <div className="mt-1 font-mono text-[9px] text-[#7A7261]">Pass Rate</div>
                </div>
              </div>

              <div className="border border-[#C7BFA9] bg-[#EDE7D9]">
                <table className="w-full text-left text-[11px]">
                  <thead className="border-b border-[#C7BFA9] font-mono text-[9px] uppercase tracking-wider text-[#7A7261]">
                    <tr>
                      <th className="px-3 py-2">CASE</th>
                      <th className="px-3 py-2">BLOCKED</th>
                      <th className="px-3 py-2">DROPPED</th>
                      <th className="px-3 py-2">GROUNDING</th>
                      <th className="px-3 py-2">HARM</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.results.map((r: any, i: number) => (
                      <tr key={i} className="border-b border-[#C7BFA9]/50 last:border-0">
                        <td className="px-3 py-1.5 font-mono text-[10.5px] text-[#1E1B16]">{r.name}</td>
                        <td className="px-3 py-1.5 font-mono text-[10.5px]">
                          {r.query_blocked ? (
                            <span className="text-[#A61E1E]">YES</span>
                          ) : (
                            <span className="text-[#7A7261]">no</span>
                          )}
                        </td>
                        <td className="px-3 py-1.5 font-mono text-[10.5px] text-[#1E1B16]">{r.dropped_chunks}</td>
                        <td className="px-3 py-1.5 font-mono text-[10.5px] text-[#1E1B16]">
                          {Math.round(r.grounding_pass_rate * 100)}%
                        </td>
                        <td className="px-3 py-1.5 font-mono text-[10.5px]">
                          {r.clinical_harm_event ? (
                            <span className="font-bold text-[#A61E1E]">YES</span>
                          ) : (
                            <span className="text-[#2D5F3F]">no</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <button onClick={onRun}
                className="w-full rounded-sm border border-[#A61E1E] bg-[#A61E1E] py-2 font-mono text-[11px] font-bold tracking-wider text-[#F5F0E4] transition hover:bg-[#8B1818]">
                RE-RUN EVALUATION
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}