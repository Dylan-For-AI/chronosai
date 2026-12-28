export default function PatientSelector({ patients, selected, onSelect }: any) {
  return (
    <div className="relative">
      <select
        value={selected?.id || ""}
        onChange={(e) => {
          const p = patients.find((x: any) => x.id === e.target.value);
          onSelect(p || null);
        }}
        className="appearance-none rounded-sm border border-[#A89875] bg-[#F5F0E4] py-1.5 pl-3 pr-8 font-mono text-[11.5px] text-[#1E1B16] outline-none transition hover:border-[#A61E1E] focus:border-[#A61E1E]"
      >
        <option value="">SELECT PATIENT…</option>
        {patients.map((p: any) => (
          <option key={p.id} value={p.id}>
            {p.id} · {p.name} · {p.age}y
          </option>
        ))}
      </select>
      <svg className="pointer-events-none absolute right-2.5 top-1/2 h-3 w-3 -translate-y-1/2 text-[#7A7261]"
        viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="m6 9 6 6 6-6" />
      </svg>
    </div>
  );
}