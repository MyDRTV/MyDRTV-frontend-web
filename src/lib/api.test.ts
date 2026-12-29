import { beforeEach, describe, expect, it, vi } from "vitest";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { apiFetch } from "./api";

vi.mock("next/headers", () => ({ cookies: vi.fn() }));
vi.mock("next/navigation", () => ({
  redirect: vi.fn((path: string) => {
    throw new Error(`redirect:${path}`);
  }),
}));

const cookiesMock = vi.mocked(cookies);
const redirectMock = vi.mocked(redirect);

describe("apiFetch", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    cookiesMock.mockResolvedValue({
      get: vi.fn().mockReturnValue({ value: "test-token" }),
    } as never);
  });

  it("adds the session token and preserves request headers", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response("ok"));
    vi.stubGlobal("fetch", fetchMock);

    await apiFetch("/movies", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
    });

    expect(fetchMock).toHaveBeenCalledWith("http://localhost:3000/movies", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer test-token",
      },
    });
    expect(redirectMock).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });

  it("redirects expired sessions to logout", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status: 401 })));

    await expect(apiFetch("/movies")).rejects.toThrow("redirect:/auth/logout");
    expect(redirectMock).toHaveBeenCalledWith("/auth/logout");
    vi.unstubAllGlobals();
  });
});
