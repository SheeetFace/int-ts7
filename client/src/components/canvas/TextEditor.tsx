import { useLayoutEffect, useRef, useState } from "react";
import { useViewStore } from "../../stores/viewStore";
import type { CanvasElement } from "../../types/canvas";

const FONT_SIZE = 28;

const fit = (el: HTMLTextAreaElement) => {
  el.style.height = "auto";
  el.style.height = `${el.scrollHeight}px`;
  el.style.width = "auto";
  el.style.width = `${el.scrollWidth + 2}px`;
};

interface Props {
  x: number;
  y: number;
  sx: number;
  sy: number;
  onCommit: (el: CanvasElement) => void;
  onCancel: () => void;
}

export function TextEditor({ x, y, sx, sy, onCommit, onCancel }: Props) {
  const strokeColor = useViewStore((s) => s.strokeColor);
  const [value, setValue] = useState("");
  const ref = useRef<HTMLTextAreaElement | null>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.focus();
    fit(el);
  }, []);

  const commit = () => {
    const text = value.trim();
    if (!text) return onCancel();
    onCommit({
      id: crypto.randomUUID(),
      type: "text",
      x,
      y,
      text,
      fontSize: FONT_SIZE,
      stroke: strokeColor,
      strokeWidth: 0,
    });
  };

  return (
    <textarea
      ref={ref}
      value={value}
      wrap="off"
      rows={1}
      placeholder="text..."
      onChange={(e) => {
        setValue(e.target.value);
        fit(e.target);
      }}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === "Enter" && !e.shiftKey) {
          e.preventDefault();
          commit();
        }
        if (e.key === "Escape") onCancel();
      }}
      className="absolute z-10 resize-none overflow-hidden border border-dashed border-primary/60 bg-transparent p-0 outline-none placeholder:text-muted-foreground/50"
      style={{
        left: sx,
        top: sy,
        minWidth: 120,
        color: strokeColor,
        fontSize: FONT_SIZE,
        lineHeight: 1,
        fontFamily: "Hanken Grotesk Variable, sans-serif",
      }}
    />
  );
}