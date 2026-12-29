
import { useRef, useState } from "react";
import type { KonvaEventObject } from "konva/lib/Node";
import type { CanvasElement } from "../types/canvas";
import { useViewStore } from "../stores/viewStore";
import { createDraft, updateDraft } from "../components/canvas/drawing";

export function useDrawing(onCreate: (el: CanvasElement) => void) {
  const startRef = useRef<{ x: number; y: number } | null>(null);
  const [draft, setDraft] = useState<CanvasElement | null>(null);
  const tool = useViewStore((s) => s.tool);
  const strokeColor = useViewStore((s) => s.strokeColor);

  const onPointerDown = (e: KonvaEventObject<PointerEvent>) => {
    if (tool === "hand" || tool === "eraser" || e.evt.button !== 0) return;
    (e.evt.target as HTMLElement)?.setPointerCapture?.(e.evt.pointerId); //!
    const pos = e.target.getStage()?.getRelativePointerPosition();
    if (!pos) return;
    startRef.current = pos;
    setDraft(createDraft(tool, pos, strokeColor));
  };

  const onPointerMove = (e: KonvaEventObject<PointerEvent>) => {
    if (!startRef.current) return;
    const pos = e.target.getStage()?.getRelativePointerPosition();
    if (!pos) return;
    setDraft((d) => (d ? updateDraft(d, startRef.current!, pos) : null));
  };

  const onPointerUp = () => {
    if (draft) onCreate(draft);
    startRef.current = null;
    setDraft(null);
  };

  return { draft, onPointerDown, onPointerMove, onPointerUp };
}