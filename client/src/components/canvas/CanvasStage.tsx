import { useRef } from "react";
import { Stage } from "react-konva";
import type { KonvaEventObject } from "konva/lib/Node";
import type { CanvasElement } from "../../types/canvas";
import type { UndoRedo } from "../../hooks/useUndoRedo";
import { ToolBar } from "../editor/Toolbar";
import { useViewport } from "../../hooks/useCanvasViewport";
import { useDrawing } from "../../hooks/useCanvasDrawing";
import { useViewStore } from "../../stores/viewStore";
import { ElementsLayer } from "./ElementsLayer";

interface Props {
  elements: CanvasElement[];
  onCreate: (el: CanvasElement) => void;
  onErase: (id: string) => void;
  onMove: (el: CanvasElement) => void;
  undoRedo: UndoRedo;
}

export function CanvasStage({ elements, onCreate, onErase, onMove, undoRedo }: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { x, y, scale, width, height, tool, gridStyle, cursor, onWheel, onDragMove } = useViewport(containerRef);
  const { draft, onPointerDown, onPointerMove, onPointerUp } = useDrawing(onCreate);
  const setSelected = useViewStore((s) => s.setSelected);

  const handleDragMove = (e: KonvaEventObject<DragEvent>) => {
    if (e.target === e.target.getStage()) onDragMove(e);
  };

  return (
    <div
      ref={containerRef}
      className={`absolute inset-0 touch-none overflow-hidden ${tool === "select" ? "cursor-default" : cursor}`}
      style={gridStyle}
    >
      <ToolBar undoRedo={undoRedo} />

      {width > 0 && height > 0 && (
        <Stage
          width={width}
          height={height}
          x={x}
          y={y}
          scaleX={scale}
          scaleY={scale}
          draggable={tool === "hand"}
          onDragMove={handleDragMove}
          onWheel={onWheel}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerLeave={onPointerUp}
          onClick={(e) => {
            if (e.target === e.target.getStage()) setSelected(null);
          }}
        >
          <ElementsLayer elements={elements} draft={draft} onErase={onErase} onMove={onMove} />
        </Stage>
      )}
    </div>
  );
}