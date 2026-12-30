import { useRef, useState } from "react";
import { Layer, Stage } from "react-konva";
import type { KonvaEventObject } from "konva/lib/Node";
import type { CanvasElement } from "../../types/canvas";
import type { UndoRedo } from "../../hooks/useUndoRedo";
import { ToolBar } from "../editor/Toolbar";
import { RemoteCursors } from "../editor/RemoteCursors";
import { useViewport } from "../../hooks/useCanvasViewport";
import { useDrawing } from "../../hooks/useCanvasDrawing";
import { useLiveUsers } from "../../hooks/useLiveUsers";
import { useViewStore } from "../../stores/viewStore";
import { ElementsLayer } from "./ElementsLayer";
import { ElementView } from "./ElementView";
import { TextEditor } from "./TextEditor";

interface Props {
  boardId: string;
  elements: CanvasElement[];
  onCreate: (el: CanvasElement) => void;
  onErase: (id: string) => void;
  onMove: (el: CanvasElement) => void;
  undoRedo: UndoRedo;
}

interface TextPos {
  x: number;
  y: number;
  sx: number;
  sy: number;
}

export function CanvasStage({ boardId, elements, onCreate, onErase, onMove, undoRedo }: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { x, y, scale, width, height, tool, gridStyle, cursor, onWheel, onDragMove } = useViewport(containerRef);
  const { draft, onPointerDown, onPointerMove, onPointerUp } = useDrawing(onCreate);
  const { cursors, drafts, sendCursor, sendMovePreview, endMovePreview } = useLiveUsers(boardId, draft);
  const setSelected = useViewStore((s) => s.setSelected);
  const setTool = useViewStore((s) => s.setTool);
  const [textPos, setTextPos] = useState<TextPos | null>(null);
  const remoteDraftIds = new Set(drafts.map((d) => d.id));

  const handleDragMove = (e: KonvaEventObject<DragEvent>) => {
    const stage = e.target.getStage();
    if (e.target === stage) {
      onDragMove(e);
      return;
    }
    const p = stage?.getRelativePointerPosition();
    if (p) sendCursor(p);
  };

  const handlePointerDown = (e: KonvaEventObject<PointerEvent>) => {
    if (tool === "text") {
      e.evt.preventDefault();
      const stage = e.target.getStage();
      const world = stage?.getRelativePointerPosition();
      const screen = stage?.getPointerPosition();
      if (world && screen) setTextPos({ x: world.x, y: world.y, sx: screen.x, sy: screen.y });
      return;
    }
    onPointerDown(e);
  };

  const handlePointerMove = (e: KonvaEventObject<PointerEvent>) => {
    onPointerMove(e);
    const p = e.target.getStage()?.getRelativePointerPosition();
    if (p) sendCursor(p);
  };

  const handlePointerLeave = () => {
    onPointerUp();
    sendCursor(null);
  };

  return (
    <div
      ref={containerRef}
      className={`absolute inset-0 touch-none overflow-hidden ${
        tool === "select" ? "cursor-default" : tool === "text" ? "cursor-text" : cursor
      }`}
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
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={onPointerUp}
          onPointerLeave={handlePointerLeave}
          onClick={(e) => {
            if (e.target === e.target.getStage()) setSelected(null);
          }}
        >
          <ElementsLayer
            elements={elements}
            draft={draft}
            remoteDraftIds={remoteDraftIds}
            onErase={onErase}
            onMove={(el) => { onMove(el); endMovePreview(el.id); }}
            onMovePreview={sendMovePreview}
          />
          <Layer listening={false}>
            {drafts.map((el) => (
              <ElementView key={el.id} el={el} />
            ))}
          </Layer>
        </Stage>
      )}

      <RemoteCursors cursors={cursors} />

      {textPos && (
        <TextEditor
          key={`${textPos.x}:${textPos.y}`}
          {...textPos}
          onCommit={(el) => {
            onCreate(el);
            setTextPos(null);
            setTool("select");
          }}
          onCancel={() => setTextPos(null)}
        />
      )}
    </div>
  );
}