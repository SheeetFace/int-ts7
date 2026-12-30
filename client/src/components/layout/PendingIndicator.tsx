import { usePendingStore } from "../../stores/pendingStore";

const pos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
let el: HTMLDivElement | null = null;

const update = (e: PointerEvent) => {
  pos.x = e.clientX;
  pos.y = e.clientY;
  if (el) el.style.transform = `translate(${pos.x + 14}px, ${pos.y + 14}px)`;
};

window.addEventListener("pointermove", update, { passive: true });
window.addEventListener("pointerdown", update, { passive: true });

export function PendingIndicator() {
  const pending = usePendingStore((s) => s.count > 0);
  if (!pending) return null;

  return (
    <div
      ref={(node) => {
        el = node;
        if (node) node.style.transform = `translate(${pos.x + 14}px, ${pos.y + 14}px)`;
      }}
      className="pointer-events-none fixed top-0 left-0 z-[100] animate-[logo-intro_2.5s_ease-in-out_infinite_alternate]"
    >
      <span className="block animate-spin text-base leading-none [animation-duration:2s]">
        ⸎
      </span>
    </div>
  );
}
