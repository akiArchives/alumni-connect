import type { SignupFormProps } from "../auth_Props";

export async function useSignup(form: SignupFormProps) {
  try {
    const res = await fetch("/api/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    const data = await res.json();
    if (!res.ok) throw data;

    // ✅ If signup succeeded, return the response
    return { message: data.msg || "Account created successfully" };

  } catch (error: any) {
    console.error(error.message || "Signup Error!");

    // ✅ Structured error handling just like useLogin
    if (typeof error === "string")
      return { error: { field: "general", message: error } };

    if (error?.idError)
      return { error: { field: "id_num", message: error.idError } };

    if (error?.error)
      return { error: { field: "email", message: error.error } };

    if (error?.message)
      return { error: { field: "general", message: error.message } };

    return { error: { field: "general", message: "Unexpected signup error" } };
  }
}