import { useEffect, type CSSProperties, type RefObject } from "react";
import type { KonvaEventObject } from "konva/lib/Node";
import { useViewStore } from "../stores/viewStore";
import { CANVAS_BG, GRID_DOT, GRID_SIZE } from "../lib/constants";

const DOT_GAP = 20;

export function useViewport(containerRef: RefObject<HTMLDivElement | null>) {
  const { x, y, scale, width, height, tool, setSize, setPosition, zoomAt, panBy } = useViewStore();

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setSize(entry.contentRect.width, entry.contentRect.height));
    ro.observe(el);
    return () => ro.disconnect();
  }, [setSize, containerRef]);

  const onWheel = (e: KonvaEventObject<WheelEvent>) => {
    e.evt.preventDefault();
    const p = e.target.getStage()?.getPointerPosition();
    if (!p) return;
    if (e.evt.ctrlKey || e.evt.metaKey) {
      zoomAt(p.x, p.y, Math.exp(-e.evt.deltaY * 0.0022));
    } else {
      const dx = e.evt.shiftKey ? e.evt.deltaY : e.evt.deltaX;
      const dy = e.evt.shiftKey ? 0 : e.evt.deltaY;
      panBy(-dx, -dy);
    }
  };

  const onDragMove = (e: KonvaEventObject<DragEvent>) => setPosition(e.target.x(), e.target.y());

  let step = GRID_SIZE;
  while (step * scale < DOT_GAP) step *= 2;

  const gridStyle: CSSProperties = {
    backgroundColor: CANVAS_BG,
    backgroundImage: `radial-gradient(${GRID_DOT} 1px, transparent 1px)`,
    backgroundSize: `${step * scale}px ${step * scale}px`,
    backgroundPosition: `${x}px ${y}px`,
  };

  const cursor =
    tool === "hand" ? "cursor-grab active:cursor-grabbing" : tool === "eraser" ? "cursor-pointer" : "cursor-crosshair";

  return { x, y, scale, width, height, tool, gridStyle, cursor, onWheel, onDragMove };
}