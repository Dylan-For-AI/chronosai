export default function PipelineTrace({ security, claims, provider }: any) {
  const verified = (claims || []).filter((c: any) => c.status === "VERIFIED").length;
  const dropped = security?.dropped_chunks ?? 0;
  const prov = (provider || "").split(":")[0] || "llm";
  const v = security?.verdict;

  return (
    <div className="pipeline-trace">
      <span className="fig-label">Fig. 1</span>
      <span className="step">① RETRIEVE</span>
      <span className="arrow">──▶</span>
      <span className={`step ${dropped > 0 ? "step-warn" : ""}`}>
        ② SANITIZE{dropped > 0 && <span className="step-detail"> · {dropped} dropped</span>}
      </span>
      <span className="arrow">──▶</span>
      <span className="step">③ GENERATE <span className="step-detail">· {prov}</span></span>
      <span className="arrow">──▶</span>
      <span className={`step ${v === "DENY" ? "step-error" : v === "REDACT" ? "step-warn" : "step-ok"}`}>
        ④ VERIFY{claims?.length > 0 && <span className="step-detail"> · {verified}/{claims.length}</span>}
      </span>
    </div>
  );
}