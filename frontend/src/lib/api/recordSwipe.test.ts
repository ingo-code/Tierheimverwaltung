import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { readToken } from "@/lib/auth/sessionToken";
import { ApiError } from "./client";
import { recordSwipe } from "./matching";

vi.mock("@/lib/auth/sessionToken", () => ({ readToken: vi.fn() }));

/** Ohne Modul-Mock: echter Client, nur fetch ist ersetzt – so zählen die echten Statuscodes. */
describe("recordSwipe", () => {
  const fetchMock = vi.fn();
  const respond = (status: number) => fetchMock.mockResolvedValue(new Response("{}", { status }));

  beforeEach(() => {
    vi.stubEnv("API_URL", "http://api.test");
    vi.mocked(readToken).mockResolvedValue("2|interessentin");
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    fetchMock.mockReset();
  });

  it("records a swipe as adopter", async () => {
    respond(201);

    await expect(recordSwipe(7, "like")).resolves.toBe("recorded");

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("http://api.test/api/matching/swipes");
    expect(init.method).toBe("POST");
    expect(JSON.parse(init.body)).toEqual({ animal_id: 7, decision: "like" });
    expect(new Headers(init.headers).get("Authorization")).toBe("Bearer 2|interessentin");
  });

  it("treats 409 and 410 as skipped", async () => {
    for (const status of [409, 410]) {
      respond(status);
      await expect(recordSwipe(7, "pass")).resolves.toBe("skipped");
    }
  });

  it("asks guests for contact details only when they are interested", async () => {
    respond(401);

    await expect(recordSwipe(7, "like")).resolves.toBe("needs_contact");
    await expect(recordSwipe(7, "pass")).resolves.toBe("skipped");
  });

  it("throws on other errors", async () => {
    respond(500);
    await expect(recordSwipe(7, "pass")).rejects.toBeInstanceOf(ApiError);
  });
});
