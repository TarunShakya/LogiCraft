const TONES = { white: "#F1F5F9", silver: "#CBD5E1", blue: "#2563EB", red: "#DC2626", yellow: "#F59E0B" };
const EDGE = "rgba(15,23,42,.25)";

function Wheels({ xs, y }) {
  return xs.map((x) => (
    <g key={x}>
      <circle cx={x} cy={y} r="10" fill="#0F172A" />
      <circle cx={x} cy={y} r="4" fill="#CBD5E1" />
    </g>
  ));
}

/** Simple illustrated truck / van tinted by vehicle color (swap for real photos later). */
export default function VehicleArt({ type, color, label }) {
  const fill = TONES[color] ?? TONES.white;
  const isVan = type.startsWith("Van");
  return (
    <svg viewBox="0 0 160 90" role="img" aria-label={label} className="h-full w-full">
      <ellipse cx="80" cy="80" rx="64" ry="4" fill="#0F172A" opacity=".12" />
      {isVan ? (
        <>
          <path d="M12 68V34q0-6 6-8l34-10h52q8 0 13 6l14 18 11 5v25z" fill={fill} stroke={EDGE} />
          <path d="M60 24h44q4 0 7 4l10 14H60z" fill="#BFD7F5" />
          <Wheels xs={[40, 118]} y={68} />
        </>
      ) : (
        <>
          <rect x="8" y="14" width="96" height="54" rx="4" fill={fill} stroke={EDGE} />
          <path d="M104 30h24l16 18v20h-40z" fill="#F8FAFC" stroke={EDGE} />
          <path d="M110 35h15l11 13h-26z" fill="#BFD7F5" />
          <rect x="8" y="64" width="136" height="6" fill="#1E293B" />
          <Wheels xs={[34, 124]} y={70} />
        </>
      )}
    </svg>
  );
}
