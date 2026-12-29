import type { SectionType } from '../types';

interface SectionThumbnailProps {
  type: SectionType;
}

export function SectionThumbnail({ type }: SectionThumbnailProps) {
  return (
    <svg
      viewBox="0 0 120 72"
      aria-hidden="true"
      className="h-14 w-full rounded border border-zinc-200 bg-zinc-50 text-zinc-400"
    >
      {type === 'cover' ? (
        <>
          <rect x="0" y="0" width="120" height="72" fill="#e4e4e7" />
          <rect x="26" y="10" width="68" height="52" rx="4" fill="#ffffff" stroke="#d4d4d8" />
          <line x1="48" y1="20" x2="72" y2="20" stroke="#a1a1aa" strokeWidth="2" />
          <rect x="38" y="26" width="44" height="7" rx="2" fill="#52525b" />
          <rect x="44" y="38" width="32" height="4" rx="1" fill="#a1a1aa" />
          <rect x="42" y="48" width="36" height="8" rx="3" fill="#27272a" />
        </>
      ) : null}

      {type === 'hero' ? (
        <>
          <rect x="42" y="9" width="36" height="4" rx="1" fill="#a1a1aa" />
          <rect x="24" y="16" width="72" height="7" rx="2" fill="#52525b" />
          <rect x="32" y="26" width="56" height="4" rx="1" fill="#d4d4d8" />
          <rect x="20" y="35" width="80" height="29" rx="3" fill="#d4d4d8" />
        </>
      ) : null}

      {type === 'profile' ? (
        <>
          <rect x="42" y="8" width="36" height="5" rx="1" fill="#52525b" />
          <rect x="14" y="19" width="42" height="45" rx="3" fill="#ffffff" stroke="#d4d4d8" />
          <circle cx="35" cy="34" r="9" fill="#d4d4d8" />
          <rect x="23" y="47" width="24" height="4" rx="1" fill="#52525b" />
          <rect x="27" y="54" width="16" height="3" rx="1" fill="#a1a1aa" />
          <rect x="64" y="19" width="42" height="45" rx="3" fill="#ffffff" stroke="#d4d4d8" />
          <circle cx="85" cy="34" r="9" fill="#d4d4d8" />
          <rect x="73" y="47" width="24" height="4" rx="1" fill="#52525b" />
          <rect x="77" y="54" width="16" height="3" rx="1" fill="#a1a1aa" />
        </>
      ) : null}

      {type === 'events' ? (
        <>
          <rect x="40" y="8" width="40" height="5" rx="1" fill="#52525b" />
          <rect x="12" y="19" width="46" height="45" rx="3" fill="#ffffff" stroke="#d4d4d8" />
          <rect x="21" y="27" width="28" height="4" rx="1" fill="#52525b" />
          <rect x="19" y="35" width="32" height="3" rx="1" fill="#a1a1aa" />
          <rect x="22" y="42" width="26" height="3" rx="1" fill="#d4d4d8" />
          <rect x="23" y="51" width="24" height="7" rx="2" fill="none" stroke="#52525b" />
          <rect x="62" y="19" width="46" height="45" rx="3" fill="#ffffff" stroke="#d4d4d8" />
          <rect x="71" y="27" width="28" height="4" rx="1" fill="#52525b" />
          <rect x="69" y="35" width="32" height="3" rx="1" fill="#a1a1aa" />
          <rect x="72" y="42" width="26" height="3" rx="1" fill="#d4d4d8" />
          <rect x="73" y="51" width="24" height="7" rx="2" fill="none" stroke="#52525b" />
        </>
      ) : null}

      {type === 'countdown' ? (
        <>
          <rect x="38" y="12" width="44" height="5" rx="1" fill="#52525b" />
          {[14, 38, 62, 86].map((x) => (
            <g key={x}>
              <rect x={x} y="25" width="20" height="28" rx="3" fill="#ffffff" stroke="#d4d4d8" />
              <rect x={x + 4} y="32" width="12" height="7" rx="1" fill="#27272a" />
              <rect x={x + 5} y="43" width="10" height="3" rx="1" fill="#a1a1aa" />
            </g>
          ))}
          <rect x="34" y="60" width="52" height="3" rx="1" fill="#d4d4d8" />
        </>
      ) : null}

      {type === 'location' ? (
        <>
          <rect x="18" y="10" width="84" height="52" rx="4" fill="#ffffff" stroke="#d4d4d8" />
          <circle cx="60" cy="24" r="5" fill="#71717a" />
          <rect x="40" y="33" width="40" height="4" rx="1" fill="#52525b" />
          <rect x="32" y="40" width="56" height="3" rx="1" fill="#a1a1aa" />
          <rect x="42" y="49" width="36" height="7" rx="2" fill="#27272a" />
        </>
      ) : null}

      {type === 'story' ? (
        <>
          <rect x="40" y="8" width="40" height="5" rx="1" fill="#52525b" />
          <line x1="22" y1="18" x2="22" y2="64" stroke="#a1a1aa" strokeWidth="1.5" />
          {[19, 36, 53].map((y) => (
            <g key={y}>
              <circle cx="22" cy={y + 4} r="2.5" fill="#52525b" />
              <rect x="30" y={y} width="72" height="12" rx="2" fill="#ffffff" stroke="#d4d4d8" />
              <rect x="35" y={y + 4} width="26" height="3" rx="1" fill="#52525b" />
            </g>
          ))}
        </>
      ) : null}

      {type === 'gallery' ? (
        <>
          <rect x="44" y="8" width="32" height="5" rx="1" fill="#52525b" />
          <rect x="14" y="19" width="28" height="44" rx="2" fill="#d4d4d8" />
          <rect x="46" y="19" width="28" height="20" rx="2" fill="#a1a1aa" />
          <rect x="46" y="43" width="28" height="20" rx="2" fill="#d4d4d8" />
          <rect x="78" y="19" width="28" height="44" rx="2" fill="#a1a1aa" />
        </>
      ) : null}

      {type === 'gift' ? (
        <>
          <rect x="40" y="8" width="40" height="5" rx="1" fill="#52525b" />
          <rect x="18" y="19" width="84" height="20" rx="3" fill="#ffffff" stroke="#d4d4d8" />
          <rect x="26" y="26" width="18" height="4" rx="1" fill="#a1a1aa" />
          <rect x="52" y="26" width="42" height="5" rx="1" fill="#52525b" />
          <rect x="18" y="44" width="84" height="20" rx="3" fill="#ffffff" stroke="#d4d4d8" />
          <rect x="26" y="51" width="18" height="4" rx="1" fill="#a1a1aa" />
          <rect x="52" y="51" width="42" height="5" rx="1" fill="#52525b" />
        </>
      ) : null}

      {type === 'rsvp' ? (
        <>
          <rect x="22" y="8" width="76" height="56" rx="4" fill="#ffffff" stroke="#d4d4d8" />
          <rect x="42" y="14" width="36" height="4" rx="1" fill="#52525b" />
          <rect x="30" y="23" width="60" height="7" rx="2" fill="#f4f4f5" stroke="#d4d4d8" />
          <rect x="30" y="34" width="60" height="7" rx="2" fill="#f4f4f5" stroke="#d4d4d8" />
          <rect x="30" y="45" width="60" height="10" rx="2" fill="#27272a" />
        </>
      ) : null}

      {type === 'closing' ? (
        <>
          <line x1="48" y1="18" x2="72" y2="18" stroke="#a1a1aa" strokeWidth="1.5" />
          <rect x="38" y="26" width="44" height="6" rx="2" fill="#52525b" />
          <rect x="28" y="38" width="64" height="4" rx="1" fill="#d4d4d8" />
          <rect x="36" y="45" width="48" height="4" rx="1" fill="#d4d4d8" />
          <rect x="42" y="55" width="36" height="6" rx="2" fill="#71717a" />
        </>
      ) : null}
    </svg>
  );
}
