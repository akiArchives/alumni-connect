import { useState } from "react";

export function useAuthform<T extends Record<string,any>>(initialFields: T){
    const [form, setFormData] = useState<T>(initialFields);

    function updateField<K extends keyof T>(field: K, value: T[K]){
        setFormData({
            ...form,
            [field]: value
        });
    }

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
            const { name, value } = e.target
            updateField(name as keyof T, value as T[keyof T])
        }

    function reset(){
        setFormData(initialFields)
    }

    return { form, handleChange, reset };
};