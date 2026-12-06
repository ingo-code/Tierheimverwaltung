import { act, renderHook } from "@testing-library/react";
import type { PointerEvent } from "react";
import { describe, expect, it, vi } from "vitest";
import { dragTransform, SWIPE_THRESHOLD, useSwipe } from "./useSwipe";

/** Minimales Pointer-Event – genug für den Hook. */
function pointer(clientX: number, clientY = 0) {
  return { clientX, clientY, pointerId: 1, currentTarget: { setPointerCapture: vi.fn() } } as unknown as PointerEvent<HTMLElement>;
}

function drag(handlers: ReturnType<typeof useSwipe>["handlers"], toX: number, toY = 0) {
  act(() => handlers.onPointerDown(pointer(100, 100)));
  act(() => handlers.onPointerMove(pointer(100 + toX, 100 + toY)));
}

describe("useSwipe", () => {
  it("follows the pointer with damped vertical movement and rotation", () => {
    const { result } = renderHook(() => useSwipe({ onSwipe: vi.fn() }));

    drag(result.current.handlers, 40, 80);

    expect(result.current.offset).toEqual({ x: 40, y: 20 });
    expect(dragTransform({ x: 40, y: 20 })).toBe("translate3d(40px, 20px, 0) rotate(2.2deg)");
  });

  it("reports a swipe to the right beyond 95 px", () => {
    const onSwipe = vi.fn();
    const { result } = renderHook(() => useSwipe({ onSwipe }));

    drag(result.current.handlers, SWIPE_THRESHOLD + 1);
    act(() => result.current.handlers.onPointerUp());

    expect(onSwipe).toHaveBeenCalledWith("right");
    expect(result.current.offset).toBeNull();
  });

  it("reports a swipe to the left beyond 95 px", () => {
    const onSwipe = vi.fn();
    const { result } = renderHook(() => useSwipe({ onSwipe }));

    drag(result.current.handlers, -120);
    act(() => result.current.handlers.onPointerCancel());

    expect(onSwipe).toHaveBeenCalledWith("left");
  });

  it("snaps back below the threshold", () => {
    const onSwipe = vi.fn();
    const { result } = renderHook(() => useSwipe({ onSwipe }));

    drag(result.current.handlers, SWIPE_THRESHOLD);
    act(() => result.current.handlers.onPointerUp());

    expect(onSwipe).not.toHaveBeenCalled();
    expect(result.current.offset).toBeNull();
  });

  it("ignores pointers while disabled", () => {
    const onSwipe = vi.fn();
    const { result } = renderHook(() => useSwipe({ onSwipe, disabled: true }));

    drag(result.current.handlers, 200);
    act(() => result.current.handlers.onPointerUp());

    expect(result.current.offset).toBeNull();
    expect(onSwipe).not.toHaveBeenCalled();
  });
});
