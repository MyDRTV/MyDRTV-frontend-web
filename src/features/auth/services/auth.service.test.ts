import { beforeEach, describe, expect, it, vi } from "vitest";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { login, logout } from "./auth.service";

vi.mock("next/headers", () => ({ cookies: vi.fn(), headers: vi.fn() }));
vi.mock("next/navigation", () => ({
  redirect: vi.fn((path: string) => {
    throw new Error(`redirect:${path}`);
  }),
}));

const cookiesMock = vi.mocked(cookies);
const headersMock = vi.mocked(headers);
const redirectMock = vi.mocked(redirect);
const cookieStore = { set: vi.fn(), delete: vi.fn() };
const form = () => {
  const data = new FormData();
  data.set("email", "admin@example.test");
  data.set("password", "password");
  return data;
};

describe("authentication actions", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    cookiesMock.mockResolvedValue(cookieStore as never);
    headersMock.mockResolvedValue(new Headers({ "x-real-ip": "198.51.100.7" }) as never);
  });

  it("reports invalid credentials and backend failures", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce(new Response(null, { status: 401 }))
        .mockResolvedValueOnce(new Response(null, { status: 503 })),
    );

    await expect(login({}, form())).resolves.toEqual({
      error: "Incorrect email or password.",
    });
    await expect(login({}, form())).resolves.toEqual({
      error: "Couldn't log in (status 503).",
    });
    vi.unstubAllGlobals();
  });

  it("rejects non-admin users and stores an admin session in HTTP-only cookies", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ user_role: "user", access_token: "user-token" })),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({ user_role: "admin", access_token: "admin-token", user_pk: "user-1" }),
        ),
      );
    vi.stubGlobal("fetch", fetchMock);

    await expect(login({}, form())).resolves.toEqual({
      error: "Only administrators can log in.",
    });
    await expect(login({}, form())).rejects.toThrow("redirect:/");
    expect(cookieStore.set).toHaveBeenNthCalledWith(1, "access_token", "admin-token", {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
    });
    expect(cookieStore.set).toHaveBeenNthCalledWith(2, "user_pk", "user-1", {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
    });
    expect(fetchMock).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        headers: {
          "Content-Type": "application/json",
          "X-Forwarded-For": "198.51.100.7",
        },
      }),
    );
    expect(redirectMock).toHaveBeenCalledWith("/");
    vi.unstubAllGlobals();
  });

  it("deletes the session cookies when logging out", async () => {
    await expect(logout()).rejects.toThrow("redirect:/auth");
    expect(cookieStore.delete).toHaveBeenCalledWith("access_token");
    expect(cookieStore.delete).toHaveBeenCalledWith("user_pk");
    expect(redirectMock).toHaveBeenCalledWith("/auth");
  });
});
