import { motion } from 'motion/react'
import { Link } from 'react-router-dom'
import { useState } from 'react'
import { useNavigate } from "react-router-dom"
import { fetchLogin, useLoginFormValidation } from './auth_lib/auth_api_fetching'
import { InputField } from './auth_lib/auth_inputFields'

interface FormData {
    email: string;
    password: string;
    remember: boolean
};

function LogIn() {
    const navigate = useNavigate();

    const [form, setForm] = useState<FormData>({
            email: "",
            password: "",
            remember: false
    })
console.log(form);
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value, type, checked } = e.target
        setForm({
            ...form,
            [name]: type === 'checkbox' ? checked : value
        })
        
    }

    const { errors, validate } = useLoginFormValidation(form);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        const validationErrors = validate();
        if (Object.keys(validationErrors).length === 0) {
        console.log("Form is valid, submitting...");
        } else {
            return;
        };

        try {
            const data = await fetchLogin(form)
            console.log(data.msg)
            navigate("/")
        } catch(err: any){
            console.error(err.message)
        };
    };

    return(
        <>
        <form onSubmit={handleSubmit} 
                className='grid grid-cols-1 sm:gap-x-10 lg:gap-x-10 xl:gap-x-12 gap-y-8 sm:grid-cols-6'>

                <h1 className='sm:col-span-full text-center text-3xl text-gray-500'>LOG IN</h1>

                <InputField grid_span='sm:col-span-full' 
                                    type='email' 
                                    placeholder='Email Address' 
                                    name='email'
                                    value={form.email}
                                    error={errors.email}
                                    onChange={handleChange} />

                <InputField grid_span='sm:col-span-full' 
                    type='password' 
                    placeholder='Password' 
                    name='password'
                    value={form.password}
                    error={errors.password}
                    onChange={handleChange} />

                <div className='sm:col-span-full group flex items-center ps-2'>
                    <motion.input whileTap={{scale: .99}} whileHover={{scale: 1.025}} 
                        type="checkbox" name='remember' id='remember' onChange={handleChange} className='mr-3 size-5' />
                    <label htmlFor='remember' className='text-md'>Remember Me</label>
                </div>

                <div className='pt-5 sm:col-span-3'>
                    <Link to={"/account/signup"}>
                        <motion.button whileTap={{scale: .90}} whileHover={{scale: 1.03}}
                            className='rounded-lg p-2 text-2xl w-full flex items-center 
                                justify-center
                                hover:bg-red-800 hover:text-white cursor-pointer'>
                                    Sign Up</motion.button>
                    </Link>        
                </div>

                <div className='pt-5 sm:col-span-3'>
                        <motion.button whileTap={{scale: .90}} whileHover={{scale: 1.03}}
                            type='submit'
                            className='bg-red-900 rounded-lg p-2 text-2xl text-white w-full 
                                hover:bg-black/80 cursor-pointer' >
                                    Login</motion.button>

                </div>
        </form>
            
        </>
        
    );
};

export default LogIn;