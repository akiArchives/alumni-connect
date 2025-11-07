import { useNavigate } from "react-router-dom"
import { Button, InputField } from "./inputFields"
import type { SignupFormProps } from "../auth_Props"

interface FormProps {
    form: SignupFormProps
    errors: Partial<SignupFormProps>
    handleChange: (e: React.ChangeEvent<HTMLInputElement>) => void
    loading: boolean
}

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

export function SignupForm({form, errors, handleChange, loading}: FormProps) {
    const navigate = useNavigate()

    return(
        <>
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
        
        
        <Button grid_span='sm:col-span-3' 
                isLoading={loading} 
                name='Back'
                type='button'
                onClick={() => navigate("/login")}
                Icon={BackIcon}
                color='hover:bg-red-800 disabled:hover:bg-white' />
                    
        <Button grid_span='sm:col-span-3' 
            isLoading={loading} 
            name='Sign Up'
            type='submit'
            color='bg-red-800 hover:bg-black/80 disabled:hover:bg-red-900 text-white' />
        </>
    )
}