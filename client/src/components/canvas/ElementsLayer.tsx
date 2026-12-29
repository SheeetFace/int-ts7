import { useEffect, useRef, useState } from "react";
import { Layer, Transformer } from "react-konva";
import type Konva from "konva";
import type { KonvaEventObject } from "konva/lib/Node";
import type { CanvasElement } from "../../types/canvas";
import { useViewStore } from "../../stores/viewStore";
import { ElementView } from "./ElementView";
import { shiftElement } from "./drawing";

interface Props {
  elements: CanvasElement[];
  draft: CanvasElement | null;
  onErase: (id: string) => void;
  onMove: (el: CanvasElement) => void;
}

export function ElementsLayer({ elements, draft, onErase, onMove }: Props) {
  const tool = useViewStore((s) => s.tool);
  const selectedId = useViewStore((s) => s.selectedId);
  const setSelected = useViewStore((s) => s.setSelected);
  const setLayer = useViewStore((s) => s.setLayer);
  const [hoverId, setHoverId] = useState<string | null>(null);
  const trRef = useRef<Konva.Transformer | null>(null);

  const erasing = tool === "eraser";
  const selecting = tool === "select";

  useEffect(() => {
    const tr = trRef.current;
    if (!tr) return;
    const node = selecting && selectedId ? useViewStore.getState().layer?.findOne(`#${selectedId}`) : undefined;
    tr.nodes(node ? [node] : []);
    tr.getLayer()?.batchDraw();
  }, [selectedId, selecting, elements]);

  const handleDragEnd = (el: CanvasElement) => (e: KonvaEventObject<DragEvent>) => {
    const node = e.target;
    if (el.type === "line" || el.type === "pen") {
      const dx = node.x();
      const dy = node.y();
      node.position({ x: 0, y: 0 });
      if (dx !== 0 || dy !== 0) onMove(shiftElement(el, dx, dy));
    } else if (el.type === "ellipse") {
      onMove({ ...el, x: node.x() - el.width / 2, y: node.y() - el.height / 2 });
    } else {
      onMove({ ...el, x: node.x(), y: node.y() });
    }
  };

  return (
    <Layer ref={setLayer} listening={erasing || selecting}>
      {elements.map((el) => (
        <ElementView
          key={el.id}
          el={el}
          listening={erasing || selecting}
          draggable={selecting}
          opacity={erasing && hoverId === el.id ? 0.35 : 1}
          onClick={erasing ? () => onErase(el.id) : selecting ? () => setSelected(el.id) : undefined}
          onDragStart={selecting ? () => setSelected(el.id) : undefined}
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