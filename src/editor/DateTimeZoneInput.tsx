import {
  buildIsoWithZone,
  parseIsoWithZone,
  type IndonesiaZone,
} from './dateTime';

interface DateTimeZoneInputProps {
  label: string;
  value: string;
  zoneLabel?: string;
  showZonePicker?: boolean;
  onChange: (nextIso: string, nextZone: IndonesiaZone) => void;
}

const ZONES: ReadonlyArray<IndonesiaZone> = ['WIB', 'WITA', 'WIT'];

export function DateTimeZoneInput({
  label,
  value,
  zoneLabel,
  showZonePicker = true,
  onChange,
}: DateTimeZoneInputProps) {
  const parsed = parseIsoWithZone(value, zoneLabel);

  return (
    <div className="space-y-1">
      <span className="text-[11px] font-medium text-zinc-600">{label}</span>
      <div className={`grid gap-1.5 ${showZonePicker ? 'grid-cols-[1fr_84px_64px]' : 'grid-cols-[1fr_88px]'}`}>
        <input
          type="date"
          value={parsed.date}
          onChange={(e) =>
            onChange(buildIsoWithZone(e.target.value, parsed.time, parsed.zone), parsed.zone)
          }
          className="min-w-0 rounded-md border border-zinc-200 px-2 py-1.5 text-xs text-zinc-900 focus:border-zinc-900 focus:outline-none tabular-nums"
        />
        <input
          type="time"
          value={parsed.time}
          onChange={(e) =>
            onChange(buildIsoWithZone(parsed.date, e.target.value, parsed.zone), parsed.zone)
          }
          className="min-w-0 rounded-md border border-zinc-200 px-2 py-1.5 text-xs text-zinc-900 focus:border-zinc-900 focus:outline-none tabular-nums"
        />
        {showZonePicker ? (
          <select
            aria-label="Zona waktu"
            value={parsed.zone}
            onChange={(e) => {
              const nextZone = e.target.value as IndonesiaZone;
              onChange(buildIsoWithZone(parsed.date, parsed.time, nextZone), nextZone);
            }}
            className="min-w-0 rounded-md border border-zinc-200 bg-white px-1.5 py-1.5 text-xs text-zinc-900 focus:border-zinc-900 focus:outline-none"
          >
            {ZONES.map((zone) => (
              <option key={zone} value={zone}>
                {zone}
              </option>
            ))}
          </select>
        ) : null}
      </div>
    </div>
  );
}
