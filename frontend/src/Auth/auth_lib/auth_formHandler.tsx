import React, { useReducer, useState } from "react";

export function useAuthform<T extends Record<string,any>>(initialFields: T){
    const [form, setFormData] = useState<T>(initialFields);
    

    function updateField<K extends keyof T>(field: K, value: T[K]){
        setFormData({
            ...form,
            [field]: value
        });
    }

    function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
            const { name, value } = e.target
            updateField(name as keyof T, value as T[keyof T])
        }

    function reset(){
        setFormData(initialFields)
    }

    return { form, handleChange, reset };
};

type Action<T> = 
 | { type: "UPDATE"; 
    field: keyof T; 
    value: any }
 | { type: "RESET";}

 export function useAuthForms<T extends Record<string, any>>(initialFields: T) {
    
    function reducer(state: T, action: Action<T>): T {
        switch (action.type) {
            case "RESET":
                return initialFields;
            case "UPDATE":
                return {...state,
                    [action.field]: action.value
                };
            default:
                return state;
        }
    }

    const [ form, dispatch ] = useReducer(reducer, initialFields);

    function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
        const { name, type, value, checked } = e.target;

        dispatch({
            type: "UPDATE",
            field: name as keyof T,
            value: type === "checkbox" ? checked : value,
        });
    }

    function reset(){
        dispatch({type: "RESET"})
    }

    return {form, handleChange, reset}
 }