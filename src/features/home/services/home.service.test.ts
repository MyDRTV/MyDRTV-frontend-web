import { beforeEach, describe, expect, it, vi } from "vitest";
import { cookies } from "next/headers";
import { apiFetch } from "@/lib/api";
import { getCurrentUser } from "./home.service";

vi.mock("next/headers", () => ({ cookies: vi.fn() }));
vi.mock("@/lib/api", () => ({ apiFetch: vi.fn() }));

const cookiesMock = vi.mocked(cookies);
const apiFetchMock = vi.mocked(apiFetch);

describe("home service", () => {
  beforeEach(() => vi.resetAllMocks());

  it("loads the current profile using the user ID cookie", async () => {
    cookiesMock.mockResolvedValue({
      get: vi.fn().mockReturnValue({ value: "user-1" }),
    } as never);
    const user = { user_pk: "user-1", user_name: "Admin", user_role: "admin" };
    apiFetchMock.mockResolvedValue(new Response(JSON.stringify(user)));

    await expect(getCurrentUser()).resolves.toEqual(user);
    expect(apiFetchMock).toHaveBeenCalledWith("/users/user-1");
  });

  it("surfaces profile API failures", async () => {
    cookiesMock.mockResolvedValue({
      get: vi.fn().mockReturnValue({ value: "user-1" }),
    } as never);
    apiFetchMock.mockResolvedValue(new Response(null, { status: 503 }));

    await expect(getCurrentUser()).rejects.toThrow(
      "Kunne ikke hente bruger (status 503)",
    );
  });
});
