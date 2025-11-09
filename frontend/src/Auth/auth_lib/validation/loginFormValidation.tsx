import { useState } from "react";
import type { LoginFormProps } from "../auth_Props";



export function useLoginFormValidation(form: LoginFormProps) {
    const [errors, setErrors] = useState<Partial<LoginFormProps>>({});

    const validate = () => {
        const newErrors: Partial<LoginFormProps> = {};

        if (!form.email) {
            newErrors.email = "Email is required";
        } else {
            const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if(!re.test(form.email)) {
                newErrors.email = 'Use proper email format. ex: "example@gmail.com"'
            }
        }

        if (!form.password) newErrors.password = "Password is required";

        setErrors(newErrors);
        return newErrors;
    };

    return { errors, setErrors, validate };
};

