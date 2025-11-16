import { AnimatePresence, motion } from "motion/react";
import sidePhoto from '../../../assets/Side-Photo.png'
import iitLogo from '../../../assets/alumni-logo.png'

 interface AuthCardProps {
    children: React.ReactNode;
 }

function AuthCard ({children}: AuthCardProps) {
    return(
        <div className='login-bg bg-linear-to-br from-yellow-500 via-red-700 to-yellow-700 flex justify-center items-center min-h-screen px-4 sm:px-20'>
                    
                    <div className='card bg-white w-full rounded-4xl shadow-xl md:grid md:grid-cols-3 lg:grid-cols-2 my-auto items-center'>
                        <div className='image hidden md:block h-80 row-span-1 sm:h-full overflow-hidden'>
                            <img src={sidePhoto} className='photo md:rounded-l-4xl md:object-cover h-full w-fit' alt="Side Photo" />
                        </div>

                        <div className='form md:col-span-2 lg:col-span-1 px-15 py-16 w-full justify-items-center bg-white rounded-4xl'>
                            <div className='Brand flex flex-wrap justify-center items-center pb-10'>
                                <img src={iitLogo} className='logo w-56' alt="Logo" />
                            </div>


                            <AnimatePresence mode="wait">
                                <motion.div 
                                    className='loginform w-full'
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    transition={{ duration: 0.2 }}>
                                        {children}
                                </motion.div>
                            </AnimatePresence>
                        </div>
                    </div>          
            </div>
    )
 }

 export default AuthCard;