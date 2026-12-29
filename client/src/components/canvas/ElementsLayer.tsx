import { useEffect, useState } from "react";
import { Layer } from "react-konva";
import type { CanvasElement } from "../../types/canvas";
import { useViewStore } from "../../stores/viewStore";
import { ElementView } from "./ElementView";

interface Props {
  elements: CanvasElement[];
  draft: CanvasElement | null;
  onErase: (id: string) => void;
}

export function ElementsLayer({ elements, draft, onErase }: Props) {
  const erasing = useViewStore((s) => s.tool === "eraser");
  const setLayer = useViewStore((s) => s.setLayer);
  const [hoverId, setHoverId] = useState<string | null>(null);

  useEffect(() => setHoverId(null), [erasing]);

  return (
    <Layer ref={setLayer} listening={erasing}>
      {elements.map((el) => (
        <ElementView
          key={el.id}
          el={el}
          listening={erasing}
          opacity={erasing && hoverId === el.id ? 0.35 : 1}
          onClick={erasing ? () => onErase(el.id) : undefined}
          onMouseEnter={erasing ? () => setHoverId(el.id) : undefined}
          onMouseLeave={erasing ? () => setHoverId(null) : undefined}
        />
      ))}
      {draft && <ElementView el={draft} />}
    </Layer>
  );
}