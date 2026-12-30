import { create } from "zustand";
import type Konva from "konva";
import { DEFAULT_STROKE, MAX_SCALE, MIN_SCALE } from "../lib/constants";

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

export type Tool = "hand" | "rect" | "ellipse" | "line" | "pen" | "eraser" | "select" | "text";

interface ViewState {
  x: number;
  y: number;
  scale: number;
  width: number;
  height: number;
  layer: Konva.Layer | null;

  tool: Tool;
  strokeColor: string;

  setLayer: (layer: Konva.Layer | null) => void;
  setSize: (width: number, height: number) => void;
  setPosition: (x: number, y: number) => void;
  panBy: (dx: number, dy: number) => void;
  zoomAt: (px: number, py: number, factor: number) => void;
  setScaleAtCenter: (target: number) => void;
  fitToContent: () => void;

  setTool: (tool: Tool) => void;
  setStrokeColor: (strokeColor: string) => void;

  selectedId: string | null;
  setSelected: (id: string | null) => void;
}

export const useViewStore = create<ViewState>((set, get) => ({
  x: 0,
  y: 0,
  scale: 1,
  width: 0,
  height: 0,
  layer: null,
  tool: "rect",
  strokeColor: DEFAULT_STROKE,

  setLayer: (layer) => set({ layer }),
  setSize: (width, height) => set({ width, height }),
  setPosition: (x, y) => set({ x, y }),
  panBy: (dx, dy) => set((s) => ({ x: s.x + dx, y: s.y + dy })),

  zoomAt: (px, py, factor) =>
    set((s) => {
      const scale = clamp(s.scale * factor, MIN_SCALE, MAX_SCALE);
      const k = scale / s.scale;
      return { scale, x: px - (px - s.x) * k, y: py - (py - s.y) * k };
    }),

  setScaleAtCenter: (target) => {
    const { width, height, scale, zoomAt } = get();
    zoomAt(width / 2, height / 2, target / scale);
  },

  fitToContent: () => {
    const { layer, width, height } = get();
    const box = layer?.getClientRect({ skipTransform: true });
    if (!box || !width || !height || (box.width === 0 && box.height === 0)) {
      set({ x: 0, y: 0, scale: 1 });
      return;
    }
    const pad = 90;
    const scale = clamp(
      Math.min((width - pad * 2) / Math.max(box.width, 1), (height - pad * 2) / Math.max(box.height, 1), 1.5),
      MIN_SCALE,
      MAX_SCALE,
    );
    set({
      scale,
      x: (width - box.width * scale) / 2 - box.x * scale,
      y: (height - box.height * scale) / 2 - box.y * scale,
    });
  },

  selectedId: null,
  setSelected: (selectedId) => set({ selectedId }),
  setTool: (tool) => set({ tool, selectedId: null }),
  setStrokeColor: (strokeColor) => set({ strokeColor }),
}));
