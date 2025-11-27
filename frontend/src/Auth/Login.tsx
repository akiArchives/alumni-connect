import { useNavigate, useSearchParams } from "react-router-dom";
import { useLoginFormValidation } from "./auth_lib/validation/loginFormValidation";
import { useAuthForms } from "./auth_lib/auth_formHandler";
import { useState } from "react";
import type { LoginFormProps } from "./auth_lib/auth_Props";
import { LoginForm } from "./auth_lib/components/loginForm";
import { useAuth } from "./auth_lib/context/auth_context";
import AuthCard from "./auth_lib/components/auth-card";

function LogIn() {
  const { form, handleChange, reset } = useAuthForms<LoginFormProps>({
    email: "",
    password: "",
    remember: false,
  });
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  const { errors, setErrors, validate } = useLoginFormValidation(form);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    const validationErrors = validate();
    if (Object.keys(validationErrors).length === 0) {
      console.log("Form is valid, submitting...");
    } else {
      console.error("Form invalid, returning...");
      setLoading(false);
      return;
    }

    try {
      const result = await login(form);
      if (result.error) {
        setErrors({ [result.error.field]: result.error.message });
        setLoading(false);
        return;
      } else {
        reset();
        setLoading(false);
        // Check for redirect parameter, otherwise go to home
        const redirectTo = searchParams.get("redirect") || "/home";
        navigate(redirectTo);
      }
    } catch (err: any) {
      console.error(err.message);
      setLoading(false);
      navigate("/fail");
    }
  }

  return (
    <>
      <AuthCard>
        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 sm:gap-x-10 lg:gap-x-10 
                        xl:gap-x-12 gap-y-8 sm:grid-cols-6"
        >
          <LoginForm
            form={form}
            errors={errors}
            handleChange={handleChange}
            loading={loading}
          />
        </form>
      </AuthCard>
    </>
  );
}

export default LogIn;
