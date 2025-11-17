import emailIcon from '../assets/Email_success_Icon.svg'
import homeIcon from '../assets/Home_Icon.svg'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import AuthCard from './auth_lib/components/auth-card'

function Success() {
    return(
        <>
        <AuthCard>
            <div className='grid grid-cols-1 sm:gap-x-10 lg:gap-x-10 xl:gap-x-12 gap-y-10 sm:grid-cols-6'>
                <h1 className='sm:col-span-full text-center text-3xl text-gray-500'>SIGN UP</h1>                        
                    
                <div className='sm:col-span-full place-items-center text-center'>
                    <img src={emailIcon} alt="Email" className='mx-auto' />
                            <h1 className='text-5xl text-amber-400 mb-3'>Account Created!</h1>
                            <p>Please wait for an email message to verify your account.</p>
                </div>

                <div className='sm:col-span-full place-items-center '>
                    <Link to={"/home"}>
                        <motion.button whileTap={{scale: .90}} whileHover={{scale: 1.03}}
                                    className='bg-red-900 rounded-lg p-2 text-2xl hover:bg-black/80 
                                        text-white w-full flex items-center justify-center cursor-pointer'>
                                            <span>
                                                <img src={homeIcon} alt="" className='mr-3'/>
                                            </span>Home</motion.button>
                    </Link>
                </div>
            </div> 
        </AuthCard>
        
        
        </>
        
    )
}

export default Success