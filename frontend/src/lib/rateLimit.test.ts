import { describe, expect, it } from "vitest";
import { createRateLimiter } from "./rateLimit";

describe("createRateLimiter", () => {
  it("blocks a key after the limit, but not other keys", () => {
    const isAllowed = createRateLimiter(2, 1000);

    expect([isAllowed("a", 5000), isAllowed("a", 5001), isAllowed("a", 5002)]).toEqual([true, true, false]);
    expect(isAllowed("b", 5003)).toBe(true);
  });

  it("starts over in the next window", () => {
    const isAllowed = createRateLimiter(1, 1000);
    isAllowed("a", 5000);

    expect(isAllowed("a", 5999)).toBe(false);
    expect(isAllowed("a", 6000)).toBe(true);
  });
});
