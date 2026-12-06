"use client";

import { useRef, useState, type PointerEvent } from "react";
import type { SwipeDirection } from "./types";

/** Werte aus code.html */
export const SWIPE_THRESHOLD = 95;
const VERTICAL_DAMPING = 0.25;
const ROTATION_PER_PX = 0.055;

export type DragOffset = { x: number; y: number };

/** transform der gezogenen Karte – Rotation folgt der Verschiebung. */
export function dragTransform({ x, y }: DragOffset): string {
  return `translate3d(${x}px, ${y}px, 0) rotate(${x * ROTATION_PER_PX}deg)`;
}

type Options = {
  onSwipe: (direction: SwipeDirection) => void;
  disabled?: boolean;
};

/**
 * Wischgeste per Pointer Events (Maus, Finger, Stift) ohne Bibliothek (F17).
 * Liefert die aktuelle Verschiebung (null = nicht gezogen) und die Handler für die oberste Karte.
 */
export function useSwipe({ onSwipe, disabled = false }: Options) {
  const [offset, setOffset] = useState<DragOffset | null>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const current = useRef<DragOffset>({ x: 0, y: 0 });

  function onPointerDown(event: PointerEvent<HTMLElement>) {
    if (disabled) return;
    start.current = { x: event.clientX, y: event.clientY };
    current.current = { x: 0, y: 0 };
    setOffset(current.current);
    event.currentTarget.setPointerCapture?.(event.pointerId);
  }

  function onPointerMove(event: PointerEvent<HTMLElement>) {
    if (!start.current) return;
    current.current = {
      x: event.clientX - start.current.x,
      y: (event.clientY - start.current.y) * VERTICAL_DAMPING,
    };
    setOffset(current.current);
  }

  function endDrag() {
    if (!start.current) return;
    start.current = null;
    setOffset(null);

    const { x } = current.current;
    if (x > SWIPE_THRESHOLD) onSwipe("right");
    else if (x < -SWIPE_THRESHOLD) onSwipe("left");
  }

  return {
    offset,
    handlers: { onPointerDown, onPointerMove, onPointerUp: endDrag, onPointerCancel: endDrag },
  };
}
