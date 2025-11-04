import { useState } from "react";

export interface LoginResponse {
  msg?: string;
  email?: string;
  password?: string;
}

interface fetchLoginProps {
    email: string;
    password: string;
    remember: boolean;
}

export function useLoginFormValidation(form: fetchLoginProps) {
    const [errors, setErrors] = useState<Partial<fetchLoginProps>>({});

    const validate = () => {
        const newErrors: Partial<fetchLoginProps> = {};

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

export async function useLogin(form: fetchLoginProps) {
    try {
        const res = await fetch('/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify(form),
    });
        const data: LoginResponse = await res.json();

        if(!res.ok) {
            throw new Error(data.msg || data.email || data.password || "Login Failed!");
            
        };
        return data;
    } catch(error: any){
        
        throw new Error(error.message || "Connection Error!");
    }
};

