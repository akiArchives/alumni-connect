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
    if (data.success) {
      console.log(data.msg);
      return { success: true, message: data.msg };
    } else if (data.error) {
      return { error: { field: data.field, message: data.error } };
    }

  } catch (error: unknown) {
    console.error(error instanceof Error ? error.message : "Login Error!");
  }
}