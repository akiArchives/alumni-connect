import { motion } from 'motion/react'
import { Link } from 'react-router-dom'
import { useState } from 'react'
import { useNavigate } from "react-router-dom"

function LogIn() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [remember, setRemember] = useState(false)
    const navigate = useNavigate();

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        fetch('/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: "include",
            body: JSON.stringify({ email, password, remember }),
        })
        .then(async (res) => {
            const data: {msg?: string} = await res.json();
            if (res.ok) {
                console.log(data.msg)
                navigate("/");
            } else {
                console.error(data.msg)
            }
        })
        .catch(err => {
            console.log(err.message)
        })
    }

    return(
        <>
        <form onSubmit={handleSubmit} 
                className='grid grid-cols-1 sm:gap-x-10 lg:gap-x-10 xl:gap-x-12 gap-y-10 sm:grid-cols-6'>

                <h1 className='sm:col-span-full text-center text-3xl text-gray-500'>LOG IN</h1>

                <div className='sm:col-span-full'>
                    <motion.input whileTap={{scale: .99}} whileHover={{scale: 1.025}}
                        type="text" placeholder='Email' value={email} onChange={(e) => setEmail(e.target.value)}
                        className="block w-full h-12 rounded-lg bg-black/5 px-3 py-1.5 text-
                            hover:bg-sky-200 hover:outline-sky-400 invalid:border-red-500
                            invalid:text-red-600 text-black outline-2 -outline-offset-1
                            outline-black/10 placeholder:text-gray-500 focus:outline-2 
                            focus:-outline-offset-2 focus:outline-indigo-500 sm:text-xl/6"
                            autoComplete="email" />
                </div>

                <div className='sm:col-span-full'>
                    <motion.input whileTap={{scale: .99}} whileHover={{scale: 1.025}} 
                        type="password" placeholder='Password' value={password} onChange={(e) => setPassword(e.target.value)}
                        className="block w-full h-12 rounded-lg bg-black/5 px-3 py-1.5 text-base
                            hover:bg-sky-200 hover:outline-sky-400 invalid:border-red-500 
                            invalid:text-red-600 text-black outline-2 -outline-offset-1 
                            outline-black/10 placeholder:text-gray-500 focus:outline-2 
                            focus:-outline-offset-2 focus:outline-indigo-500 sm:text-xl/6" 
                            autoComplete="current-password" />
                </div>

                <div className='sm:col-span-full group flex items-center ps-2'>
                    <motion.input whileTap={{scale: .99}} whileHover={{scale: 1.025}} 
                        type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className='mr-3 size-5' />
                    <label htmlFor='remember' className='text-xl'>Remember Me</label>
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
        
    )
}

export default LogIn