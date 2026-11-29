export function LogoMark({ className = "h-14 w-14" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <rect width="64" height="64" rx="18" fill="#143028" />
      <circle cx="32" cy="36" r="22" fill="#1c4d36" />
      <polygon points="32,8 37,18 32,16 27,18" fill="#f0d78c" />
      <polygon points="32,16 44,34 20,34" fill="#186b42" />
      <polygon points="32,26 48,46 16,46" fill="#2f9d62" />
      <rect x="28" y="46" width="8" height="10" rx="1" fill="#6b3a22" />
      <rect x="42" y="40" width="12" height="10" rx="1.5" fill="#c81e3a" />
      <rect x="46.2" y="40" width="3.6" height="10" fill="#f0d78c" />
      <rect x="42" y="43.2" width="12" height="3.2" fill="#f0d78c" />
    </svg>
  );
}

export function TreeArt({ className = "h-40 w-28" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 180" className={className} aria-hidden>
      <polygon points="60,6 70,28 64,26 54,28" fill="#f0d78c" />
      <polygon points="60,18 92,78 28,78" fill="#17673f" />
      <polygon points="60,48 104,112 16,112" fill="#1f7a4d" />
      <polygon points="60,78 112,146 8,146" fill="#2f9d62" />
      <rect x="50" y="146" width="20" height="26" rx="3" fill="#6b3a22" />
      <circle cx="46" cy="70" r="5" fill="#c81e3a" />
      <circle cx="78" cy="96" r="5" fill="#f0d78c" />
      <circle cx="58" cy="118" r="5" fill="#d7ecff" />
      <circle cx="34" cy="126" r="4" fill="#c81e3a" />
      <circle cx="86" cy="128" r="4" fill="#f0d78c" />
    </svg>
  );
}

export function GiftBox({ shaking = false, open = false }: { shaking?: boolean; open?: boolean }) {
  const state = shaking ? "is-shaking" : open ? "is-open" : "";
  return (
    <svg viewBox="0 0 160 150" className={`gift ${state}`} aria-hidden>
      <g className="gift-lid">
        <rect x="28" y="48" width="104" height="28" rx="6" fill="#9d1830" />
        <rect x="72" y="48" width="16" height="28" fill="#f0d78c" />
        <path d="M80 48c-14-22-34-18-28 0" fill="none" stroke="#f0d78c" strokeWidth="6" strokeLinecap="round" />
        <path d="M80 48c14-22 34-18 28 0" fill="none" stroke="#f0d78c" strokeWidth="6" strokeLinecap="round" />
      </g>
      <rect x="34" y="74" width="92" height="62" rx="8" fill="#c81e3a" />
      <rect x="72" y="74" width="16" height="62" fill="#f0d78c" />
    </svg>
  );
}

export function Chevron() {
  return (
    <svg viewBox="0 0 20 20" className="h-4 w-4" aria-hidden>
      <path d="M12.5 4.5 7 10l5.5 5.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
