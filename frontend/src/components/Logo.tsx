export default function Logo({ size = 56 }: { size?: number }) {
  return (
    <svg viewBox="0 0 200 200" width={size} height={size}
      style={{ filter: "drop-shadow(0 0.5px 0 rgba(166,30,30,0.15))" }}>
      <g transform="rotate(-6 100 100)">
        <ellipse cx="100" cy="100" rx="92" ry="70" fill="none" stroke="#A61E1E" strokeWidth="3.5" />
        <ellipse cx="100" cy="100" rx="82" ry="61" fill="none" stroke="#A61E1E" strokeWidth="1" />
        <text x="100" y="52" textAnchor="middle" fontFamily="'IBM Plex Mono', monospace"
          fontSize="11" fontWeight="700" letterSpacing="3.5" fill="#A61E1E">CHRONOSAI</text>
        <line x1="52" y1="60" x2="148" y2="60" stroke="#A61E1E" strokeWidth="0.8" />
        <g transform="translate(100 100)">
          <path d="M-13,-19 L13,-19 L13,-17.5 L2.5,0 L13,17.5 L13,19 L-13,19 L-13,17.5 L-2.5,0 L-13,-17.5 Z"
            fill="none" stroke="#A61E1E" strokeWidth="2.2" strokeLinejoin="round" />
          <line x1="-11.5" y1="-17.5" x2="11.5" y2="-17.5" stroke="#A61E1E" strokeWidth="2.2" />
          <line x1="-11.5" y1="17.5" x2="11.5" y2="17.5" stroke="#A61E1E" strokeWidth="2.2" />
          <circle cx="-2" cy="-13" r="1" fill="#A61E1E" />
          <circle cx="1.5" cy="-10" r="0.8" fill="#A61E1E" />
          <circle cx="-1" cy="12" r="1" fill="#A61E1E" />
          <circle cx="2.5" cy="10" r="0.7" fill="#A61E1E" />
        </g>
        <line x1="52" y1="140" x2="148" y2="140" stroke="#A61E1E" strokeWidth="0.8" />
        <text x="100" y="155" textAnchor="middle" fontFamily="'IBM Plex Mono', monospace"
          fontSize="8.5" fontWeight="600" letterSpacing="2.2" fill="#A61E1E">CLINICAL VERIFICATION</text>
        <text x="100" y="167" textAnchor="middle" fontFamily="'IBM Plex Mono', monospace"
          fontSize="7" letterSpacing="3" fill="#A61E1E">★ MMXXVI ★</text>
      </g>
    </svg>
  );
}