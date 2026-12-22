import { WINGS } from '../data/museumData';
import { useMuseumStore } from '../store/useMuseumStore';

const SHORT: Record<string, string> = {
  home: 'Dome',
  projects: 'North',
  leadership: 'East',
  media: 'West',
  achievements: 'South',
  guestbook: 'Alcove',
  contact: 'Altar',
};

export function Minimap() {
  const activeWing = useMuseumStore((s) => s.activeWing);
  const setActiveWing = useMuseumStore((s) => s.setActiveWing);
  const viewMode = useMuseumStore((s) => s.viewMode);
  if (viewMode !== '3d') return null;

  const active = WINGS.find((w) => w.id === activeWing) ?? WINGS[0];

  return (
    <div className="museum-panel pointer-events-auto fixed right-3 top-[64px] z-30 w-[148px] rounded-xl p-2 sm:right-5 sm:top-[72px] sm:w-[168px]">
      <p className="px-1 pb-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-[#8E6F1A] dark:text-[#D4AF37]">
        Floor plan
      </p>
      <svg viewBox="0 0 100 100" className="h-[112px] w-full" role="img" aria-label="Basilica floor plan">
        <path
          d="M34 8 H66 V34 H92 V66 H66 V92 H34 V66 H8 V34 H34 Z"
          fill="currentColor"
          fillOpacity="0.06"
          stroke="currentColor"
          strokeOpacity="0.35"
          strokeWidth="1.4"
        />
        <circle cx="50" cy="50" r="12" fill="none" stroke="#D4AF37" strokeOpacity="0.7" strokeWidth="1" />
        {WINGS.map((w) => {
          const [cx, cy] = w.mapPos;
          const on = activeWing === w.id;
          return (
            <g key={w.id} onClick={() => setActiveWing(w.id)} className="cursor-pointer">
              <circle cx={cx} cy={cy} r="11" fill="transparent" />
              <circle cx={cx} cy={cy} r={on ? 4.4 : 3.1} fill={on ? '#D4AF37' : 'currentColor'} fillOpacity={on ? 1 : 0.55} />
              <text
                x={cx}
                y={cy + (cy > 70 ? -8 : 14)}
                textAnchor="middle"
                fontSize="7"
                fill="currentColor"
                fillOpacity={on ? 1 : 0.7}
              >
                {SHORT[w.id]}
              </text>
            </g>
          );
        })}
      </svg>
      <button
        type="button"
        onClick={() => setActiveWing(active.id)}
        className="mt-1 w-full truncate px-1 text-left text-[10px] font-medium text-[var(--text-primary)]"
      >
        {active.label}
      </button>
    </div>
  );
}
