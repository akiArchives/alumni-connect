
import sidePhoto from './assets/Side-Photo.png'
import iitLogo from './assets/IIT_logo.svg'
import SignUp from './Account_Stuff/Signup'
import Fail from './Account_Stuff/404'
import Login from './Account_Stuff/Login'
import Success from './Account_Stuff/Success'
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
            <div className='login-bg bg-linear-to-br from-yellow-500 via-red-700 to-yellow-700 flex justify-center md:items-center min-h-screen max-h-screen  md:px-10 lg:px-10 xl:px-40 md:py-10'>
                    <motion.div className='card bg-white md:rounded-4xl shadow-xl lg:grid lg:grid-cols-2'
                            initial={{ opacity: 1, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            transition={{ duration: 0.3 }}>
                        <div className='image h-80 row-span-1 lg:h-full overflow-hidden'>
                            <img src={sidePhoto} className='photo  md:rounded-t-4xl lg:rounded-l-4xl lg:rounded-t-none lg:object-cover lg:h-full w-fit' alt="Side Photo" />
                        </div>

                        <div className='form lg:col-span-1 px-15 py-12 justify-items-center bg-white rounded-r-4xl'>
                            <div className='Brand flex flex-wrap justify-center items-center xl:pt-10 pb-5'>
                                <img src={iitLogo} className='logo self-center rounded-full' alt="Logo" />
                                <div className='title text-center'>
                                    <p className='text-5xl text-red-900'>ALUMNI</p>
                                    <p className='text-3xl text-red-900'>CONNECT</p>
                                </div>
                            </div>


                            <AnimatePresence mode="wait">
                                <motion.div 
                                    className='loginform w-full h-[360px] min-h-[360px] grid grid-cols-1 
                                            sm:gap-x-10 lg:gap-x-10 xl:gap-x-12 gap-y-10 sm:grid-cols-6'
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