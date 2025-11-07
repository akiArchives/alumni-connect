import type { LoginFormProps } from "../auth_Props";

export async function useLogin(form: LoginFormProps) {
  try {
    const res = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(form),
    });

    const data = await res.json();
    if (!res.ok) throw data;

  } catch (error: any) {
    console.error(error.message || "Login Error!");

    if (typeof error === "string")
      return { error: { field: "email", message: error } };

    if (error?.email)
      return { error: { field: "email", message: error.email } };

    if (error?.password)
      return { error: { field: "password", message: error.password } };

    if (error?.message)
      return { error: { field: "general", message: error.message } };

    return { error: { field: "general", message: "Unexpected login error" } };
  }
}