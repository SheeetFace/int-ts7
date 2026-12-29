import type { CanvasElement } from "../../types/canvas";
import type { Tool } from "../../stores/viewStore";

export function createDraft(tool: Tool, p: { x: number; y: number }, stroke: string): CanvasElement | null {
  const base = { id: crypto.randomUUID(), stroke, strokeWidth: 2 };
  if (tool === "rect") return { ...base, type: "rect", x: p.x, y: p.y, width: 0, height: 0, fill: null };
  if (tool === "ellipse") return { ...base, type: "ellipse", x: p.x, y: p.y, width: 0, height: 0, fill: null };
  if (tool === "line") return { ...base, type: "line", points: [p.x, p.y, p.x, p.y] };
  if (tool === "pen") return { ...base, type: "pen", points: [p.x, p.y] };
  return null;
}

export function updateDraft(el: CanvasElement, start: { x: number; y: number }, curr: { x: number; y: number }): CanvasElement {
  switch (el.type) {
    case "rect":
    case "ellipse":
      return {
        ...el,
        x: Math.min(start.x, curr.x),
        y: Math.min(start.y, curr.y),
        width: Math.abs(curr.x - start.x),
        height: Math.abs(curr.y - start.y),
      };
    case "line":
      return { ...el, points: [start.x, start.y, curr.x, curr.y] };
    case "pen": {
      const [lx, ly] = el.points.slice(-2);
      if (Math.hypot(curr.x - lx, curr.y - ly) < 1.5) return el;
      return { ...el, points: [...el.points, curr.x, curr.y] };
    }
    default:
      return el;
  }
}