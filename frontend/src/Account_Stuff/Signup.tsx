import { Link } from 'react-router-dom'
import backIcon from '../assets/Back_Icon.svg'
import { motion } from 'motion/react'
import { useState } from 'react'
import { useSignupFormValidation } from './auth_lib/auth_api_fetching'
import { InputField } from './auth_lib/auth_inputFields'

interface FormData {
    first_name: string;
    last_name: string;
    id_num: string;
    year_grad: number;
    email: string;
    password: string;
    password2: string;
};

function SignUp() {

    const [form, setForm] = useState<FormData>({
        first_name: "",
        last_name: "",
        id_num: "",
        year_grad: 1968,
        email: "",
        password: "",
        password2: "",

    })
console.log(form);
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target
        const newValue = name === "year_grad" ? (value ? parseInt(value) : 1990) : value
        setForm({
            ...form,
            [name]: newValue
        })
        
    }

    const { errors, validate } = useSignupFormValidation(form);

    function handleSubmit(e: React.FormEvent){
        e.preventDefault()
        const validationErrors = validate();
        if (Object.keys(validationErrors).length === 0) {
        console.log("Form is valid, submitting...");
        } else {
            return;
        }

        fetch('/api/signup', {
                method: "POST",
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(form)
            })
            .then(async (res) => {
                const data: {msg?: string, error: string | "", idError: string | ""} = await res.json();
                if (res.ok) {
                    console.log(data.msg)
                } else {
                    console.error(data.idError)
                    console.error(data.error)

                }
            })
            .catch((err) => console.error("Server error: " + err.message));
    }
    
    return(
        <>
        <form onSubmit={handleSubmit}
            className='grid grid-cols-1 sm:gap-x-10 lg:gap-x-10 xl:gap-x-12 gap-y-6 sm:grid-cols-6'
        >
            
            <h1 className='sm:col-span-full text-center text-3xl text-gray-500'>SIGN UP</h1>

            <InputField grid_span='sm:col-span-3' 
                    type='text' 
                    placeholder='First Name' 
                    name='first_name'
                    value={form.first_name}
                    error={errors.first_name}
                    onChange={handleChange} />

            <InputField grid_span='sm:col-span-3' 
                    type='text' 
                    placeholder='Last Name' 
                    name='last_name'
                    value={form.last_name}
                    error={errors.last_name}
                    onChange={handleChange} />

            <InputField grid_span='sm:col-span-3' 
                    type='text' 
                    placeholder='YYYY-NNNN' 
                    pattern="^\d{4}-\d{4}$"
                    name='id_num'
                    value={form.id_num}
                    error={errors.id_num}
                    onChange={handleChange} />

            <InputField grid_span='sm:col-span-3' 
                    type='text' 
                    placeholder='Year Graduated' 
                    name='year_grad'
                    error={errors.year_grad}
                    onChange={handleChange} />

            <InputField grid_span='sm:col-span-full' 
                    type='email' 
                    placeholder='Email Address' 
                    name='email'
                    value={form.email}
                    error={errors.email}
                    onChange={handleChange} />

            <InputField grid_span='sm:col-span-3' 
                    type='password' 
                    placeholder='Password' 
                    minLength={8}
                    name='password'
                    value={form.password}
                    error={errors.password}
                    onChange={handleChange} />

            <InputField grid_span='sm:col-span-3' 
                    type='password' 
                    placeholder='Repeat Password' 
                    name='password2'
                    value={form.password2}
                    error={errors.password2}
                    onChange={handleChange} />

            <div className='sm:col-span-3'>
                <Link to={"/account/login"}>
                    <motion.button whileTap={{scale: .90}} whileHover={{scale: 1.03}}
                            className='rounded-lg p-2 text-2xl w-full flex 
                                items-center justify-center hover:bg-red-800 
                                hover:text-white cursor-pointer'>
                                    <span>
                                        <img src={backIcon} alt="" className='mr-2'/>
                                    </span>
                                Back</motion.button>
                </Link>
                
            </div>
                        
            <div className='sm:col-span-3'>
                <motion.button whileTap={{scale: .90}} whileHover={{scale: 1.03}}
                        type='submit'
                        className='bg-red-900 rounded-lg p-2 text-2xl 
                            text-white w-full hover:bg-black/80 cursor-pointer'>
                            Sign Up</motion.button>


            </div>
        </form>
            
        </>
    )
}

export default SignUp