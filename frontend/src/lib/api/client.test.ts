import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { readToken } from "@/lib/auth/sessionToken";
import { ApiError, apiFetch } from "./client";

vi.mock("@/lib/auth/sessionToken", () => ({ readToken: vi.fn() }));
const tokenMock = vi.mocked(readToken);

function jsonResponse(status: number, body: unknown) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("apiFetch", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.stubEnv("API_URL", "http://api.test");
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    fetchMock.mockReset();
    tokenMock.mockReset();
  });

  it("prefixes the path with API_URL and asks for JSON", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { data: [] }));

    const result = await apiFetch("/api/animals?page=2");

    expect(result).toEqual({ ok: true, data: { data: [] } });
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("http://api.test/api/animals?page=2");
    expect(new Headers(init.headers).get("Accept")).toBe("application/json");
    expect(init.cache).toBe("no-store");
  });

  // Server Actions lassen sich mit beliebigen Werten aufrufen, auch mit Text statt einer ID
  it.each(["/api/animals/../staff/me", "/api/animals/%2e%2e/staff/me", "/api/animals/1\\..\\2", "/api/animals/1#x", "@evil.test/api"])(
    "refuses the manipulated path %s",
    async (path) => {
      await expect(apiFetch(path)).rejects.toThrow("Ungültiger API-Pfad");
      expect(fetchMock).not.toHaveBeenCalled();
    },
  );

  it("sends the token of the logged-in staff member as bearer", async () => {
    tokenMock.mockResolvedValue("1|geheim");
    fetchMock.mockResolvedValue(jsonResponse(200, { data: [] }));

    await apiFetch("/api/animals");

    const [, init] = fetchMock.mock.calls[0];
    expect(new Headers(init.headers).get("Authorization")).toBe("Bearer 1|geheim");
  });

  it("sends the adopter token when asked as adopter", async () => {
    tokenMock.mockImplementation(async (role) => (role === "adopter" ? "2|interessentin" : "1|personal"));
    fetchMock.mockResolvedValue(jsonResponse(200, { data: [] }));

    await apiFetch("/api/matching/species", { as: "adopter" });

    const [, init] = fetchMock.mock.calls[0];
    expect(new Headers(init.headers).get("Authorization")).toBe("Bearer 2|interessentin");
  });

  it("sends no Authorization header without a login or when asked without a token", async () => {
    fetchMock.mockImplementation(async () => jsonResponse(200, { data: [] }));

    await apiFetch("/api/animals");
    tokenMock.mockResolvedValue("1|geheim");
    await apiFetch("/api/staff/login", { as: null });

    for (const [, init] of fetchMock.mock.calls) {
      expect(new Headers(init.headers).has("Authorization")).toBe(false);
    }
  });

  it("returns validation errors for 422 responses", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(422, { message: "invalid", errors: { name: ["The name field is required."] } }),
    );

    const result = await apiFetch("/api/animals", { method: "POST", body: {} });

    expect(result).toEqual({ ok: false, errors: { name: ["The name field is required."] } });
    const [, init] = fetchMock.mock.calls[0];
    expect(init.method).toBe("POST");
    expect(init.body).toBe("{}");
    expect(new Headers(init.headers).get("Content-Type")).toBe("application/json");
  });

  it("sends FormData as multipart without a JSON content type", async () => {
    fetchMock.mockResolvedValue(jsonResponse(201, { data: {} }));
    const body = new FormData();
    body.set("name", "Luna");

    await apiFetch("/api/animals", { method: "POST", body });

    const [, init] = fetchMock.mock.calls[0];
    expect(init.body).toBe(body);
    // fetch setzt multipart/form-data inkl. boundary selbst
    expect(new Headers(init.headers).has("Content-Type")).toBe(false);
  });

  it("throws an ApiError for other failed responses", async () => {
    fetchMock.mockResolvedValue(jsonResponse(500, { message: "boom" }));

    await expect(apiFetch("/api/animals")).rejects.toThrow(ApiError);
  });
});

describe("apiFetch without body", () => {
  const fetchMock = vi.fn();

  beforeEach(() => vi.stubGlobal("fetch", fetchMock));
  afterEach(() => vi.unstubAllGlobals());

  it("accepts 202 and 204 responses without a body", async () => {
    for (const status of [202, 204]) {
      fetchMock.mockResolvedValue(new Response(null, { status }));
      await expect(apiFetch("/api/x", { method: "POST" })).resolves.toEqual({ ok: true, data: null });
    }
  });
});
