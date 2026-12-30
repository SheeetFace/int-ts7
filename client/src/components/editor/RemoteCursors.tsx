import { useViewStore } from "../../stores/viewStore";
import type { RemoteCursor } from "../../hooks/useLiveUsers";

export function RemoteCursors({ cursors }: { cursors: RemoteCursor[] }) {
  const x = useViewStore((s) => s.x);
  const y = useViewStore((s) => s.y);
  const scale = useViewStore((s) => s.scale);

  return (
    <div className="pointer-events-none absolute inset-0 z-[5] overflow-hidden">
      {cursors.map((c) => {
        const color = c.user.color;

        return (
          <div
            key={c.id}
            className="absolute top-0 left-0 transition-transform duration-100 ease-linear"
            style={{ transform: `translate(${c.x * scale + x}px, ${c.y * scale + y}px)` }}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" className="overflow-visible">
              <path
                d="M 1 1 L 22 8.8 L 8.8 22 Z"
                fill={`color-mix(in srgb, ${color} 22%, #191715)`}
                fillOpacity="0.9"
                stroke={color}
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
            </svg>
            <span
              className="absolute -top-2 left-2 max-w-[68px] origin-bottom-left rotate-[20.5deg] truncate text-[9px] leading-none font-medium tracking-wider"
              style={{
                color,
              }}
            >
              {c.user.nickname}
            </span>
          </div>
        );
      })}
    </div>
  );
}
