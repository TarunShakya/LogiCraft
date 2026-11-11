export default function Avatar({ name, src, className = "h-12 w-12" }) {
  const initials = name.split(" ").map((n) => n[0]).join("").slice(0, 2);
  return src ? (
    <img src={src} alt={name} className={`shrink-0 rounded-full object-cover ${className}`} />
  ) : (
    <span className={`flex shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary ${className}`} aria-hidden="true">
      {initials}
    </span>
  );
}
