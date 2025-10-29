import { motion } from 'motion/react'
import { Link } from 'react-router-dom'

function LogIn() {
    return(
        <>
            <h1 className='sm:col-span-full text-center text-3xl text-gray-500'>LOG IN</h1>

            <div className='sm:col-span-full'>
                <motion.input whileTap={{scale: .99}} whileHover={{scale: 1.025}}
                    type="text" placeholder='Email' 
                    className="block w-full h-12 rounded-lg bg-black/5 px-3 py-1.5 text-
                        hover:bg-sky-200 hover:outline-sky-400 invalid:border-red-500
                        invalid:text-red-600 text-black outline-2 -outline-offset-1
                        outline-black/10 placeholder:text-gray-500 focus:outline-2 
                        focus:-outline-offset-2 focus:outline-indigo-500 sm:text-xl/6" />
            </div>
            <div className='sm:col-span-full'>
                <motion.input whileTap={{scale: .99}} whileHover={{scale: 1.025}}
                    type="text" placeholder='Password' 
                    className="block w-full h-12 rounded-lg bg-black/5 px-3 py-1.5 text-base
                        hover:bg-sky-200 hover:outline-sky-400 invalid:border-red-500 
                        invalid:text-red-600 text-black outline-2 -outline-offset-1 
                        outline-black/10 placeholder:text-gray-500 focus:outline-2 
                        focus:-outline-offset-2 focus:outline-indigo-500 sm:text-xl/6" />
            </div>
            <div className='sm:col-span-full group flex items-center ps-2'>
                <motion.input whileTap={{scale: .99}} whileHover={{scale: 1.025}}
                    type="checkbox" name="remember" id="remember" className='mr-3 size-5' />
                <label htmlFor='remember' className='text-xl'>Remember Me</label>
            </div>
            <div className='sm:col-span-3'>
                <Link to={"/account/signup"}>
                    <motion.button whileTap={{scale: .90}} whileHover={{translateY:-2 , scale: 1.1}}
                        className='rounded-lg p-2 text-2xl w-full flex items-center 
                            justify-center
                            hover:bg-red-800 hover:text-white cursor-pointer'>
                                Sign Up</motion.button>
                </Link>
                
                            
            </div>
            <div className='sm:col-span-3'>
                <Link to={"/"}>
                    <motion.button whileTap={{scale: .90}} whileHover={{scale: 1.03}}
                            className='bg-red-900 rounded-lg p-2 text-2xl text-white w-full 
                                hover:bg-black/80 cursor-pointer' >
                                    Login</motion.button>
                </Link>
            </div>
        </>
        
    )
}

export default LogIn