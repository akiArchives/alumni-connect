import { useNavigate } from 'react-router-dom'
import { useSignupFormValidation } from './auth_lib/validation/signupFormValidation'
import { useAuthform } from './auth_lib/auth_formHandler'
import { useState } from 'react'
import type { SignupFormProps } from './auth_lib/auth_Props'
import { useAuth } from './auth_lib/context/auth_context'
import AuthCard from './auth_lib/components/auth-card'
import { AdminSignupForm } from './auth_lib/components/adminsignupform'
import { useToast } from '../utils/toast_context'

function AdminSignUp() {
    const { form, handleChange, reset } = useAuthform<SignupFormProps>({
        first_name: "",
        last_name: "",
        id_num: "",
        year_grad: "1969",
        email: "",
        password: "",
        password2: "",
        verified: true,
        admin: true,
    })
    const navigate = useNavigate()
    const { signup } = useAuth()
    const { showToast } = useToast()

    const { errors, validate, setErrors } = useSignupFormValidation(form);
    const [ loading, setLoading ] = useState(false)

    async function handleSubmit(e: React.FormEvent){
        e.preventDefault();
        setLoading(true);

        const validationErrors = validate();
        if (Object.keys(validationErrors).length === 0) {
        console.log("Form is valid, submitting...");
        
        } else {
            setLoading(false);
            console.error("Form invalid, returning...");
            showToast("danger", "Form Invalid. Please fix it.")
            return;
        }
        setErrors({})

        try {
            const result = await signup(form)
            if (result.error) {
                setErrors({ [result.error.field]: result.error.message });
                console.log(errors)
                setLoading(false);
                return;
            } else {
                reset();
                showToast("success", "Signed up successfully! You are now n admin!")
                setLoading(false)
                navigate("/signup/success");
            }
            
        } catch(err: any){
            console.error(err.message)
            showToast("danger", "Something went wrong.")
        } finally {
            setLoading(false)
        }
    }
    
    return(
        <>
        <AuthCard>
            <form onSubmit={handleSubmit}
                className='grid grid-cols-1 sm:gap-x-6 xl:gap-x-10 gap-y-6 sm:grid-cols-6'>
                <AdminSignupForm form={form} errors={errors} handleChange={handleChange} loading={loading} />
            </form> 
        </AuthCard>
        </>
    )
}

export default AdminSignUp