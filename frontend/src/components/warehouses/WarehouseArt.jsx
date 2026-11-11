/** Simple illustrated warehouse tinted by `tone` (swap for real photos later). */
export default function WarehouseArt({ tone, label }) {
  return (
    <svg viewBox="0 0 240 140" role="img" aria-label={label} className="h-full w-full">
      <rect width="240" height="140" fill="#DBEAFE" />
      <rect y="112" width="240" height="28" fill="#CBD5E1" />
      <rect x="30" y="50" width="180" height="64" fill="#F8FAFC" stroke="rgba(15,23,42,.2)" />
      <polygon points="20,52 120,20 220,52" fill={tone} />
      <rect x="44" y="70" width="40" height="44" rx="2" fill="#94A3B8" />
      <rect x="100" y="70" width="40" height="44" rx="2" fill="#94A3B8" />
      <rect x="156" y="70" width="40" height="44" rx="2" fill="#94A3B8" />
      {[44, 100, 156].map((x) => [78, 86, 94, 102].map((y) => <line key={`${x}-${y}`} x1={x} x2={x + 40} y1={y} y2={y} stroke="#64748B" strokeWidth="1.5" />))}
      <rect x="100" y="56" width="40" height="8" rx="2" fill={tone} opacity=".85" />
    </svg>
  );
}
