import { useState } from "react";
import type { SignupFormProps } from "../auth_Props";



export function useSignupFormValidation(form: Partial<SignupFormProps>) {
    const [errors, setErrors] = useState<Partial<SignupFormProps>>({});

    const validate = () => {
        const newErrors: Partial<SignupFormProps> = {};
        if (!form.first_name) newErrors.first_name = "First name is required";
        if (!form.last_name) newErrors.last_name = "Last name is required";

        if (!form.id_num) {
            newErrors.id_num = "ID number is required";
        } else {
            const regex = /^\d{4}-\d{4}$/;
            if (!regex.test(form.id_num)) {
                newErrors.id_num = "ID number must be YYYY-NNNN";
            } else {
                const year = parseInt(form.id_num.split('-')[0], 10)
                if(year < 1968) newErrors.id_num = "Wow! Amazing for you to be a part of MSU-IIT before it was established!"
            };
        }

        if (!form.year_grad) {
            newErrors.year_grad = "Did you graduate yet?";
        } else {
            const year = parseInt(form.year_grad, 10)
            if (year <= 1968) newErrors.year_grad = "WOW! How did you graduate before MSU-IIT was established?";
            const currentYear = new Date().getFullYear();
            if (year > currentYear) newErrors.year_grad = "Are you a time traveller?";
        };

        if (!form.email) newErrors.email = "Email is required";
        
        if (!form.password) {
            newErrors.password = "Password is required",
            newErrors.password2 = "Password is required";
        } else if (form.password.length < 8) {
            newErrors.password = "Password must be at least 8 characters long";
        };

        if (form.password !== form.password2) newErrors.password2 = "Passwords must match";

        setErrors(newErrors);
        return newErrors;
    };

    return { errors, validate, setErrors };
};