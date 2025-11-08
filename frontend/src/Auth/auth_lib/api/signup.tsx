import type { SignupFormProps } from "../auth_Props";

export async function useSignup(form: SignupFormProps) {
  try {
    const res = await fetch("/api/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    const data = await res.json();
    if (data.success) {
      return { message: data.msg || "Account created successfully" }
    } else if (data.error) {
        return { error: { field: data.field, message: data.error } };
    }

  } catch (error: any) {
    console.error(error.message || "Signup Error!");
    return { success: false, error: { message: error.message || "Signup failed" } };
  }
}