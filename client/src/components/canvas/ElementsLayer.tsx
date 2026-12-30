import { useEffect, useRef, useState } from "react";
import { Layer, Transformer } from "react-konva";
import type Konva from "konva";
import type { KonvaEventObject } from "konva/lib/Node";
import type { CanvasElement } from "../../types/canvas";
import { useViewStore } from "../../stores/viewStore";
import { ElementView } from "./ElementView";
import { shiftElement } from "./drawing";

const elementAtNode = (el: CanvasElement, node: Konva.Node): CanvasElement => {
  if (el.type === "line" || el.type === "pen") return shiftElement(el, node.x(), node.y());
  if (el.type === "ellipse") return { ...el, x: node.x() - el.width / 2, y: node.y() - el.height / 2 };
  return { ...el, x: node.x(), y: node.y() };
};

interface Props {
  elements: CanvasElement[];
  draft: CanvasElement | null;
  remoteDraftIds: Set<string>;
  onErase: (id: string) => void;
  onMove: (el: CanvasElement) => void;
  onMovePreview: (el: CanvasElement) => void;
}

export function ElementsLayer({ elements, draft, remoteDraftIds, onErase, onMove, onMovePreview }: Props) {
  const tool = useViewStore((s) => s.tool);
  const selectedId = useViewStore((s) => s.selectedId);
  const setSelected = useViewStore((s) => s.setSelected);
  const setLayer = useViewStore((s) => s.setLayer);
  const [hoverId, setHoverId] = useState<string | null>(null);
  const trRef = useRef<Konva.Transformer | null>(null);

  const erasing = tool === "eraser";
  const selecting = tool === "select";
  const visible = elements.filter((el) => !remoteDraftIds.has(el.id));

  useEffect(() => {
    const tr = trRef.current;
    if (!tr) return;
    const node = selecting && selectedId ? useViewStore.getState().layer?.findOne(`#${selectedId}`) : undefined;
    tr.nodes(node ? [node] : []);
    tr.getLayer()?.batchDraw();
  }, [selectedId, selecting, elements]);

  const handleDragEnd = (el: CanvasElement) => (e: KonvaEventObject<DragEvent>) => {
    const node = e.target;
    const next = elementAtNode(el, node);
    const moved = JSON.stringify(next) !== JSON.stringify(el);
    if (el.type === "line" || el.type === "pen") node.position({ x: 0, y: 0 });
    if (moved) onMove(next);
  };

  return (
    <Layer ref={setLayer} listening={erasing || selecting}>
      {visible.map((el) => (
        <ElementView
          key={el.id}
          el={el}
          listening={erasing || selecting}
          draggable={selecting}
          opacity={erasing && hoverId === el.id ? 0.35 : 1}
          onClick={erasing ? () => onErase(el.id) : selecting ? () => setSelected(el.id) : undefined}
          onDragStart={selecting ? () => { setSelected(el.id); onMovePreview(el); } : undefined}
          onDragMove={selecting ? (e) => onMovePreview(elementAtNode(el, e.target)) : undefined}
          onDragEnd={selecting ? handleDragEnd(el) : undefined}
          onMouseEnter={erasing ? () => setHoverId(el.id) : undefined}
          onMouseLeave={erasing ? () => setHoverId(null) : undefined}
        />
      ))}
      {draft && <ElementView el={draft} />}
      <Transformer
        ref={trRef}
        resizeEnabled={false}
        rotateEnabled={false}
        listening={false}
        borderStroke="#D6B995"
        anchorStroke="#D6B995"
        anchorFill="#211E1A"
        anchorSize={6}
        padding={4}
      />
    </Layer>
  );
}