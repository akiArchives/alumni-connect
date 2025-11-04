import { Link, useNavigate } from 'react-router-dom'
import { useSignup, useSignupFormValidation } from './auth_lib/auth_signup_api'
import { InputField, Button } from './auth_lib/auth_inputFields'
import { useAuthform } from './auth_lib/auth_form'
import { useState } from 'react'

type FormDataProps = {
    first_name: string;
    last_name: string;
    id_num: string;
    year_grad: string;
    email: string;
    password: string;
    password2: string;
};

function BackIcon() {
 return(
    <svg 
        xmlns="https://www.w3.org/TR/SVG2/"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-5 h-5"
    >
      <path d="M19 12H5" />
      <path d="M12 19l-7-7 7-7" />
    </svg>
 )
}


function SignUp() {
    const { form, handleChange, reset } = useAuthform<FormDataProps>({
        first_name: "",
        last_name: "",
        id_num: "",
        year_grad: "",
        email: "",
        password: "",
        password2: "",
    })
    const navigate = useNavigate()
    console.log(form);

    const { errors, validate } = useSignupFormValidation(form);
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
            return;
        }

        try {
            const data = await useSignup(form)
            console.log(data.msg)
            reset()
            navigate("/account/success")
        } catch(err: any){
            console.error(err.message)
        } finally {
            setLoading(false)
        }
    }
    
    return(
        <>
        <form onSubmit={handleSubmit}
            className='grid grid-cols-1 sm:gap-x-6 xl:gap-x-10 gap-y-6 sm:grid-cols-6'
        >
            <h1 className='sm:col-span-full text-center text-3xl text-gray-500'>SIGN UP</h1>

            <InputField grid_span='sm:col-span-3' 
                    isLoading={loading}
                    type='text' 
                    placeholder='First Name' 
                    name='first_name'
                    value={form.first_name}
                    error={errors.first_name}
                    onChange={handleChange} />

            <InputField grid_span='sm:col-span-3' 
                    type='text' 
                    isLoading={loading}
                    placeholder='Last Name' 
                    name='last_name'
                    value={form.last_name}
                    error={errors.last_name}
                    onChange={handleChange} />

            <InputField grid_span='sm:col-span-3' 
                    type='text' 
                    isLoading={loading}
                    placeholder='YYYY-NNNN' 
                    pattern="^\d{4}-\d{4}$"
                    name='id_num'
                    value={form.id_num}
                    error={errors.id_num}
                    onChange={handleChange} />

            <InputField grid_span='sm:col-span-3' 
                    type='text' 
                    isLoading={loading}
                    placeholder='Year Graduated' 
                    name='year_grad'
                    value={form.year_grad}
                    error={errors.year_grad}
                    onChange={handleChange} />

            <InputField grid_span='sm:col-span-full' 
                    type='email' 
                    isLoading={loading}
                    placeholder='Email Address' 
                    name='email'
                    value={form.email}
                    error={errors.email}
                    onChange={handleChange} />

            <InputField grid_span='sm:col-span-3' 
                    type='password' 
                    isLoading={loading}
                    placeholder='Password' 
                    minLength={8}
                    name='password'
                    value={form.password}
                    error={errors.password}
                    onChange={handleChange} />

            <InputField grid_span='sm:col-span-3' 
                    type='password' 
                    isLoading={loading}
                    placeholder='Repeat Password' 
                    name='password2'
                    value={form.password2}
                    error={errors.password2}
                    onChange={handleChange} />

            <Link to={"/account/login"} className='sm:col-span-3'>
                        <Button grid_span='sm:col-span-3' 
                            isLoading={loading} 
                            name='Back'
                            type='button'
                            Icon={BackIcon}
                            color='hover:bg-red-800 disabled:hover:bg-white' />
            </Link>
                        
            <Button grid_span='sm:col-span-3' 
                isLoading={loading} 
                name='Sign Up' 
                color='bg-red-900 hover:bg-black/80 disabled:hover:bg-red-900 text-white' />
        </form> 
        </>
    )
}

export default SignUp