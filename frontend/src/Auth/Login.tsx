import { motion } from 'motion/react'
import { Link } from 'react-router-dom'
import { useNavigate } from "react-router-dom"
import { useLogin, useLoginFormValidation } from './auth_lib/auth_login_api'
import { InputField, Button } from './auth_lib/auth_inputFields'
import { useAuthform } from './auth_lib/auth_form'
import { useState } from 'react'

interface FormDataProps {
    email: string;
    password: string;
    remember: boolean
};

function LogIn() {
    const { form, handleChange, reset } = useAuthform<FormDataProps>({
            email: "",
            password: "",
            remember: false,
        })
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false)
    console.log(form);

    const { errors, setErrors, validate } = useLoginFormValidation(form);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setLoading(true)

        setTimeout(async () => {
            const validationErrors = validate();
            if (Object.keys(validationErrors).length === 0) {
                console.log("Form is valid, submitting...");
            } else {
                console.error("Form invalid, returning...")
                setLoading(false)
                return;
            };

            try {
                const data = await useLogin(form)
                console.log(data.msg)
                reset()
                navigate("/")
            } catch(err: any){
                if (err.message === "Wrong password"){
                    setErrors({password: err.message})
                } else {
                    setErrors({email: err.message})
                }
                console.error(err.message)
            }    
        })
        
    };

    return(
        <>
            <form onSubmit={handleSubmit} 
                className='grid grid-cols-1 sm:gap-x-10 lg:gap-x-10 
                        xl:gap-x-12 gap-y-8 sm:grid-cols-6'>
                    <h1 className='sm:col-span-full text-center text-3xl text-gray-500'>LOG IN</h1>

                    <InputField grid_span='sm:col-span-full' 
                        type='text' 
                        isLoading={loading}
                        placeholder='Email Address' 
                        name='email'
                        value={form.email}
                        error={errors.email}
                        onChange={handleChange} />

                    <InputField grid_span='sm:col-span-full' 
                        type='password' 
                        isLoading={loading}
                        placeholder='Password' 
                        name='password'
                        value={form.password}
                        error={errors.password}
                        onChange={handleChange} />

                    <div className='sm:col-span-full group flex items-center ps-2'>
                        <motion.input whileTap={{scale: .99}} whileHover={{scale: 1.025}} disabled={loading}
                            type="checkbox" name='remember' id='remember' onChange={handleChange} className='mr-3 size-5' />
                        <label htmlFor='remember' className='text-md'>Remember Me</label>
                    </div>

                    <Link to={"/account/signup"} className='sm:col-span-3'>
                        <Button grid_span='sm:col-span-3' 
                            isLoading={loading} 
                            name='Sign Up'
                            type='button'
                            color='hover:bg-red-800 disabled:hover:bg-white' />
                    </Link>
                    

                    <Button grid_span='sm:col-span-3' 
                        isLoading={loading} 
                        name='Login'
                        type='submit'
                        color='bg-red-800 hover:bg-black/80 disabled:hover:bg-red-900 text-white' />
            </form>
            </>
        
    );
};



export default LogIn;