export interface ElementBase {
  id: string;
  stroke: string;
  strokeWidth: number;
}

export interface RectElement extends ElementBase {
  type: "rect";
  x: number;
  y: number;
  width: number;
  height: number;
  fill: string | null;
}

export interface EllipseElement extends ElementBase {
  type: "ellipse";
  x: number;
  y: number;
  width: number;
  height: number;
  fill: string | null;
}

export interface LineElement extends ElementBase {
  type: "line";
  points: [number, number, number, number];
}

export interface PenElement extends ElementBase {
  type: "pen";
  points: number[];
}

export interface TextElement extends ElementBase {
  type: "text";
  x: number;
  y: number;
  text: string;
  fontSize: number;
}

export type CanvasElement = RectElement | EllipseElement | LineElement | PenElement | TextElement;

export interface BoardPage {
  id: string;
  name: string;
  elements: CanvasElement[];
}

export interface Board {
  id: string;
  name: string;
  createdAt: number;
  pages: BoardPage[];
}

export type BoardOp = { type: "add" | "remove"; element: CanvasElement };