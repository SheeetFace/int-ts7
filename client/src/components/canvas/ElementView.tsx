import { Ellipse, Line, Rect, Text } from "react-konva";
import type { KonvaEventObject } from "konva/lib/Node";
import type { CanvasElement } from "../../types/canvas";

interface Props {
  el: CanvasElement;
  listening?: boolean;
  draggable?: boolean;
  opacity?: number;
  onClick?: () => void;
  onDragStart?: () => void;
  onDragMove?: (e: KonvaEventObject<DragEvent>) => void;
  onDragEnd?: (e: KonvaEventObject<DragEvent>) => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
}

export function ElementView({ el, listening = false, draggable = false, opacity = 1, onClick, onDragStart, onDragMove, onDragEnd, onMouseEnter, onMouseLeave }: Props) {
  const common = {
    id: el.id,
    stroke: el.stroke,
    strokeWidth: el.strokeWidth,
    listening,
    draggable,
    opacity,
    hitStrokeWidth: 14,
    perfectDrawEnabled: false,
    onClick,
    onDragStart,
    onDragMove,
    onDragEnd,
    onMouseEnter,
    onMouseLeave,
  };

  switch (el.type) {
    case "rect":
      return <Rect {...common} x={el.x} y={el.y} width={el.width} height={el.height} fill={el.fill ?? (listening ? "transparent" : undefined)} cornerRadius={2} />;
    case "ellipse":
      return <Ellipse {...common} x={el.x + el.width / 2} y={el.y + el.height / 2} radiusX={el.width / 2} radiusY={el.height / 2} fill={el.fill ?? (listening ? "transparent" : undefined)} />;
    case "line":
      return <Line {...common} points={el.points} lineCap="round" />;
    case "pen":
      return <Line {...common} points={el.points} tension={0.35} lineCap="round" lineJoin="round" />;
    case "text":
      return <Text {...common} strokeWidth={0} x={el.x} y={el.y} text={el.text} fontSize={el.fontSize} fontFamily="Hanken Grotesk Variable, sans-serif" fill={el.stroke} />;
  }
}