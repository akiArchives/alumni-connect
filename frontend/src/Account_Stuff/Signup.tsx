import { Link } from 'react-router-dom'
import backIcon from '../assets/Back_Icon.svg'
import { motion } from 'motion/react'

function SignUp() {
    
    return(
        <>
        
            <h1 className='sm:col-span-full text-center text-3xl text-gray-500'>SIGN UP</h1>

            <div className='sm:col-span-3 '>
                <motion.input whileTap={{scale: .99}} whileHover={{scale: 1.025}}
                    type="text" placeholder='First Name' 
                    className="block h-12 w-full rounded-lg bg-black/5 px-3 py-1.5
                            text-base hover:bg-sky-200 hover:outline-sky-400
                            text-black outline-2 -outline-offset-1 outline-black/10 
                            placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 
                            focus:outline-indigo-500 sm:text-xl/6" />
            </div>

            <div className='sm:col-span-3'>
                <motion.input whileTap={{scale: .99}} whileHover={{scale: 1.025}}
                    type="text" placeholder='Last Name' 
                    className="block w-full h-12 rounded-lg bg-black/5 px-3 py-1.5 text-base 
                        hover:bg-sky-200 hover:outline-sky-400 text-black outline-2 -outline-offset-1 
                        outline-black/10 placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 
                        focus:outline-indigo-500 sm:text-xl/6" />
            </div>

            <div className='sm:col-span-3'>
                <motion.input whileTap={{scale: .99}} whileHover={{scale: 1.025}}
                    type="text" placeholder='ID Number' 
                    className="block w-full h-12 rounded-lg bg-black/5 px-3 py-1.5 
                        text-base hover:bg-sky-200 hover:outline-sky-400 text-black 
                        outline-2 -outline-offset-1 outline-black/10 placeholder:text-gray-500 
                        focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500 
                        sm:text-xl/6" />
            </div>

            <div className='sm:col-span-3'>
                <motion.input whileTap={{scale: .99}} whileHover={{scale: 1.025}}
                    type="text" placeholder='Year Graduated' 
                    className="block h-12 w-full rounded-lg bg-black/5 px-3 py-1.5 
                        text-base hover:bg-sky-200 hover:outline-sky-400 text-black 
                        outline-2 -outline-offset-1 outline-black/10 placeholder:text-gray-500 
                        focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500 sm:text-xl/6" />
            </div>

            <div className='sm:col-span-full'>
                <motion.input whileTap={{scale: .99}} whileHover={{scale: 1.025}}
                    type="text" placeholder='Email' 
                    className="block w-full h-12 rounded-lg bg-black/5 px-3 py-1.5 
                        text-base hover:bg-sky-200 hover:outline-sky-400 
                        text-black outline-2 -outline-offset-1 outline-black/10 
                        placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 
                        focus:outline-indigo-500 sm:text-xl/6" />
            </div>

            <div className='sm:col-span-3'>
                <motion.input whileTap={{scale: .99}} whileHover={{scale: 1.025}}
                    type="text" placeholder='Password' 
                    className="block w-full h-12 rounded-lg bg-black/5 px-3 py-1.5
                        text-base hover:bg-sky-200 hover:outline-sky-400 
                        text-black outline-2 -outline-offset-1 outline-black/10 
                        placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 
                        focus:outline-indigo-500 sm:text-xl/6" />
            </div>

            <div className='sm:col-span-3'>
                <motion.input whileTap={{scale: .99}} whileHover={{scale: 1.025}}
                    type="text" placeholder='Repeat Password' 
                    className="block w-full h-12 rounded-lg bg-black/5 px-3 
                        py-1.5 text-base hover:bg-sky-200 hover:outline-sky-400 
                        text-black outline-2 -outline-offset-1 outline-black/10 
                        placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 
                        focus:outline-indigo-500 sm:text-xl/6" />
            </div>

            <div className='sm:col-span-3'>
                <Link to={"/account/login"}>
                    <motion.button whileTap={{scale: .90}} whileHover={{translateY:-2 , scale: 1.03}}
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
                <Link to={"/account/success"}>
                    <motion.button whileTap={{scale: .90}} whileHover={{translateY:-2 , scale: 1.03}}
                        className='bg-red-900 rounded-lg p-2 text-2xl 
                            text-white w-full hover:bg-black/80 cursor-pointer'>
                            Sign Up</motion.button>
                </Link>

            </div>
        </>
    )
}

export default SignUp