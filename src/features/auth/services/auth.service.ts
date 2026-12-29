"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { API_URL } from "@/lib/api";
import type { LoginState } from "@/features/auth/types/auth.types";

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const clientIp = (await headers()).get("x-real-ip");
  const response = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(clientIp ? { "X-Forwarded-For": clientIp } : {}),
    },
    body: JSON.stringify({
      email: formData.get("email"),
      password: formData.get("password"),
    }),
  });

  if (response.status === 401) return { error: "Incorrect email or password." };
  if (!response.ok) return { error: `Couldn't log in (status ${response.status}).` };

  const data = await response.json();

  // Kun admins må logge ind på websitet
  if (data.user_role !== "admin") return { error: "Only administrators can log in." };

  // httpOnly: browserens JavaScript kan ikke læse tokenet
  const cookieStore = await cookies();
  const cookieOptions = { httpOnly: true, sameSite: "lax" as const, path: "/" };
  cookieStore.set("access_token", data.access_token, cookieOptions);
  cookieStore.set("user_pk", data.user_pk, cookieOptions);

  redirect("/");
}
export async function logout() {
  const cookieStore = await cookies();
  cookieStore.delete("access_token");
  cookieStore.delete("user_pk");
  redirect("/auth");
}
