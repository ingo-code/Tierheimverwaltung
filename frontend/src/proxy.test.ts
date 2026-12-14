// @vitest-environment node
import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { MAX_WRITES, proxy } from "./proxy";

function send(ip: string | null, method = "POST") {
  const headers = new Headers(ip ? { "x-real-ip": ip } : {});
  return proxy(new NextRequest("http://tierheim.test/animals", { method, headers })).status;
}

describe("proxy", () => {
  it("answers 429 after too many writes from one visitor, reads still work", () => {
    for (let i = 0; i < MAX_WRITES; i++) expect(send("203.0.113.1")).toBe(200);

    expect(send("203.0.113.1")).toBe(429);
    expect(send("203.0.113.1", "GET")).toBe(200);
    expect(send("203.0.113.2")).toBe(200);
  });

  it("counts IPv6 addresses of the same network together", () => {
    for (let i = 0; i < MAX_WRITES; i++) send(`2001:db8:1:2::${i + 1}`);

    expect(send("2001:db8:1:2::ffff")).toBe(429);
    expect(send("2001:db8:1:3::1")).toBe(200);
  });

  it("does not limit without a reverse proxy (local development)", () => {
    for (let i = 0; i < MAX_WRITES; i++) send(null);

    expect(send(null)).toBe(200);
  });
});
