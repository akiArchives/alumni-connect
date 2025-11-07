import { useNavigate } from "react-router-dom"
import type { LoginFormProps } from "../auth_Props"
import { Button, InputField } from "./inputFields"
import { motion } from "motion/react"

interface FormProps {
    form: LoginFormProps
    errors: Partial<LoginFormProps>
    handleChange: (e: React.ChangeEvent<HTMLInputElement>) => void
    loading: boolean

}

export function LoginForm({form, errors, handleChange, loading}: FormProps) {
    const navigate = useNavigate()

    return(
        <>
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
                type="checkbox" name='remember' id='remember'checked={form.remember} onChange={handleChange} className='mr-3 size-5' />
                <label htmlFor='remember' className='text-md'>Remember Me</label>
        </div>

        <Button grid_span='sm:col-span-3' 
                isLoading={loading} 
                name='Sign Up'
                type='button'
                onClick={() => navigate("/signup")}
                color='hover:bg-red-800 disabled:hover:bg-white' />
                    
        <Button grid_span='sm:col-span-3' 
            isLoading={loading} 
            name='Login'
            type='submit'
            color='bg-red-800 hover:bg-black/80 disabled:hover:bg-red-900 text-white' />
        </>
    )
}