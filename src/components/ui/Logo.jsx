export function LogoMark({ size = 32 }) {
  return (
    <svg width={size} height={(size * 30) / 32} viewBox="0 0 32 30" aria-hidden="true">
      <rect x="2" y="16" width="7" height="12" rx="1.5" fill="#2DBE5A" />
      <rect x="12" y="9" width="7" height="19" rx="1.5" fill="#9AD62A" />
      <rect x="22" y="2" width="7" height="26" rx="1.5" fill="#F2C230" />
    </svg>
  );
}

export default function Logo({ light = false }) {
  return (
    <div className="flex items-center gap-2.5">
      <LogoMark size={32} />
      <span className={`text-2xl font-extrabold tracking-tight ${light ? 'text-white' : 'text-ink'}`}>
        InvestTrack
      </span>
    </div>
  );
}
