import { useRef } from "react";
import { Stage } from "react-konva";
import type { CanvasElement } from "../../types/canvas";
import { ToolBar } from "../editor/Toolbar";
import { useViewport } from "../../hooks/useCanvasViewport";
import { useDrawing } from "../../hooks/useCanvasDrawing";
import { ElementsLayer } from "./ElementsLayer";

interface Props {
  elements: CanvasElement[];
  onCreate: (el: CanvasElement) => void;
  onErase: (id: string) => void;
  onUndo: () => void;
  canUndo: boolean;
}

export function CanvasStage({ elements, onCreate, onErase, onUndo, canUndo }: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { x, y, scale, width, height, tool, gridStyle, cursor, onWheel, onDragMove } = useViewport(containerRef);
  const { draft, onPointerDown, onPointerMove, onPointerUp } = useDrawing(onCreate);

  return (
    <div ref={containerRef} className={`absolute inset-0 touch-none overflow-hidden ${cursor}`} style={gridStyle}>
      <ToolBar onUndo={onUndo} canUndo={canUndo} />

      {width > 0 && height > 0 && (
        <Stage
          width={width}
          height={height}
          x={x}
          y={y}
          scaleX={scale}
          scaleY={scale}
          draggable={tool === "hand"}
          onDragMove={onDragMove}
          onWheel={onWheel}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerLeave={onPointerUp}
        >
          <ElementsLayer elements={elements} draft={draft} onErase={onErase} />
        </Stage>
      )}
    </div>
  );
}