
import sidePhoto from './assets/Side-Photo.png'
import iitLogo from './assets/IIT_logo.svg'
import SignUp from './Auth/Signup'
import Fail from './Auth/404'
import Login from './Auth/Login'
import Success from './Auth/Success'
import { useParams, useNavigate } from 'react-router-dom'
import { useEffect } from 'react'
import { AnimatePresence, motion } from 'motion/react'


interface SiteProps {
    site: "login" | "success" | "signup" | "fail"
}

type AccountView = "login" | "signup" | "success" | "fail";

const siteMap = {
  login: <Login />,
  signup: <SignUp />,
  success: <Success />,
  fail: <Fail />
};

function Site({ site } : SiteProps) {
  return siteMap[site] || <Fail />;
}


function Account() {
    const { mode } = useParams<{ mode?: string }>();
    const navigate = useNavigate();

    useEffect(() => {
        if (mode !== "login" && mode !== "signup" && mode !== "success") {
            navigate("/account/fail", { replace: true })
        }
    }, [mode, navigate])

    const currentSite: AccountView = 
        mode === "login" || mode === "signup" || mode === "success" 
        ? mode 
        : "fail";

  return (
        <>
            <div className='login-bg bg-linear-to-br from-yellow-500 via-red-700 to-yellow-700 flex justify-center md:items-center min-h-screen md:py-28 px-20 py-10'>
                    
                    <motion.div className='card bg-white w-full rounded-4xl shadow-xl md:grid md:grid-cols-3 lg:grid-cols-2 my-auto'
                            initial={{ opacity: 1, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            transition={{ duration: 0.3 }}>
                        <div className='image hidden md:block h-80 row-span-1 sm:h-full overflow-hidden'>
                            <img src={sidePhoto} className='photo md:rounded-l-4xl md:object-cover h-full w-fit' alt="Side Photo" />
                        </div>

                        <div className='form md:col-span-2 lg:col-span-1 px-15 py-12 w-full justify-items-center bg-white rounded-4xl'>
                            <div className='Brand flex flex-wrap justify-center items-center pb-5'>
                                <img src={iitLogo} className='logo self-center rounded-full' alt="Logo" />
                                <div className='title text-center'>
                                    <p className='text-5xl text-red-900'>ALUMNI</p>
                                    <p className='text-3xl text-red-900'>CONNECT</p>
                                </div>
                            </div>


                            <AnimatePresence mode="wait">
                                <motion.div 
                                    className='loginform w-full min-h-[365px]'
                                    key={currentSite}
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    transition={{ duration: 0.2 }}>
                                        <Site site={currentSite}/>
                                </motion.div>
                            </AnimatePresence>
                        </div>
                    </motion.div>          
            </div>
        </>
  )
}

export default Account