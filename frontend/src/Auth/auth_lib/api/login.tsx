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
      console.log(data.resp)
    } else if (data.error) {
      return { error: { field: data.field, message: data.error } };
    }

  } catch (error: any) {
    console.error(error.message || "Login Error!");
  }
}