import clsx from "clsx";

// A caduceus reimagined as a DNA double-helix wound around a central staff —
// the molecular tumor board in one mark.
export function CaduceusMark({ className, animated = false }: { className?: string; animated?: boolean }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden>
      <defs>
        <linearGradient id="cad-g" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
          <stop stopColor="#54dcf0" />
          <stop offset="0.55" stopColor="#22c3dd" />
          <stop offset="1" stopColor="#e3a730" />
        </linearGradient>
        <radialGradient id="cad-glow" cx="0.5" cy="0.5" r="0.5">
          <stop stopColor="#22c3dd" stopOpacity="0.5" />
          <stop offset="1" stopColor="#22c3dd" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="24" cy="24" r="22" fill="url(#cad-glow)" opacity={animated ? 0.9 : 0.5} />
      {/* central staff */}
      <line x1="24" y1="6" x2="24" y2="42" stroke="url(#cad-g)" strokeWidth="2.4" strokeLinecap="round" />
      {/* helix strands */}
      <path
        d="M24 8 C 12 14, 36 20, 24 26 C 12 32, 36 38, 24 42"
        stroke="url(#cad-g)"
        strokeWidth="2.2"
        strokeLinecap="round"
        className={animated ? "animate-breathe" : ""}
      />
      <path
        d="M24 8 C 36 14, 12 20, 24 26 C 36 32, 12 38, 24 42"
        stroke="url(#cad-g)"
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity="0.8"
      />
      {/* rungs */}
      {[12, 20, 28, 36].map((y, i) => (
        <line key={i} x1="17" y1={y} x2="31" y2={y} stroke="#8eecfb" strokeWidth="1.1" opacity="0.45" />
      ))}
      {/* wings */}
      <path d="M24 9 C 18 5, 11 6, 8 9 C 14 9, 20 10, 24 12 Z" fill="url(#cad-g)" opacity="0.85" />
      <path d="M24 9 C 30 5, 37 6, 40 9 C 34 9, 28 10, 24 12 Z" fill="url(#cad-g)" opacity="0.85" />
      <circle cx="24" cy="7" r="2.1" fill="#e3a730" />
    </svg>
  );
}

export function Wordmark({ className, sub }: { className?: string; sub?: boolean }) {
  return (
    <div className={clsx("flex items-center gap-3", className)}>
      <CaduceusMark className="h-9 w-9 shrink-0" animated />
      <div className="leading-none">
        <div className="text-[15px] font-semibold tracking-[0.22em] text-slate-100">
          CADUCEUS
        </div>
        {sub && (
          <div className="mt-1 text-[10px] font-medium uppercase tracking-[0.18em] text-slate-500">
            Virtual Molecular Tumor Board
          </div>
        )}
      </div>
    </div>
  );
}
