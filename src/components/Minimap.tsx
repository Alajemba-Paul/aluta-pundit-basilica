import { WINGS } from '../data/museumData';
import { useMuseumStore } from '../store/useMuseumStore';

export function Minimap() {
  const activeWing = useMuseumStore((s) => s.activeWing);
  const setActiveWing = useMuseumStore((s) => s.setActiveWing);
  const active = WINGS.find((w) => w.id === activeWing) ?? WINGS[0];

  return (
    <aside
      aria-label="Floor plan"
      className="museum-panel pointer-events-auto fixed right-3 top-[60px] z-30 w-[144px] p-2 sm:right-5 sm:top-[68px] sm:w-[164px]"
    >
      <svg
        viewBox="0 0 100 100"
        className="h-[124px] w-full sm:h-[136px]"
        role="img"
        aria-label="Basilica floor plan"
      >
        {/* Cruciform four arms */}
        <path
          d="M36 8 H64 V36 H92 V64 H64 V92 H36 V64 H8 V36 H36 Z"
          fill="#1B1815"
          stroke="rgba(244,241,236,0.22)"
          strokeWidth="1.2"
        />
        {/* Two south alcoves */}
        <rect
          x="10"
          y="66"
          width="24"
          height="20"
          rx="2"
          fill="#1B1815"
          stroke="rgba(244,241,236,0.22)"
          strokeWidth="1.1"
        />
        <rect
          x="66"
          y="66"
          width="24"
          height="20"
          rx="2"
          fill="#1B1815"
          stroke="rgba(244,241,236,0.22)"
          strokeWidth="1.1"
        />
        {/* Central Dome circle */}
        <circle
          cx="50"
          cy="50"
          r="13"
          fill="none"
          stroke="rgba(212,175,55,0.55)"
          strokeWidth="1"
        />

        {/* Interactive wing nodes — r=12 gives >=34px tap targets */}
        {WINGS.map((w) => {
          const [cx, cy] = w.mapPos;
          const on = activeWing === w.id;
          const labelY = cy > 70 ? cy - 8 : cy + 12;
          return (
            <g
              key={w.id}
              onClick={() => setActiveWing(w.id)}
              className="cursor-pointer"
              role="button"
              tabIndex={0}
              aria-label={`Go to ${w.label}`}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setActiveWing(w.id);
                }
              }}
            >
              <circle cx={cx} cy={cy} r="12" fill="transparent" />
              <circle
                cx={cx}
                cy={cy}
                r={on ? 4.4 : 3}
                fill={on ? '#D4AF37' : '#A49B8E'}
              />
              <text
                x={cx}
                y={labelY}
                textAnchor="middle"
                fontSize="7.2"
                fontFamily="Plus Jakarta Sans, sans-serif"
                fill={on ? '#F4F1EC' : '#A49B8E'}
                fontWeight={on ? 600 : 400}
              >
                {w.mapLabel}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="mt-1 border-t border-[rgba(244,241,236,0.1)] pt-1.5 text-center text-[11px] font-medium text-[#F4F1EC]">
        {active.roomTitle}
      </div>
    </aside>
  );
}
