import { motion } from "motion/react"
import { Link } from "react-router-dom"
import AuthCard from "./auth_lib/components/auth-card"

function Fail() {
    return(
        <>
        <AuthCard>
            <div className="col-span-full text-center my-[100px]">
                <h1 className="text-2xl ">Something Went Wrong</h1>
            </div>

            <div className="col-span-full">
                <Link to={"/login"}>
                    <motion.button whileTap={{scale: .90}} whileHover={{scale: 1.03}}
                            className='bg-red-900 rounded-lg p-2 text-2xl hover:bg-black/80 
                            text-white w-full flex items-center justify-center cursor-pointer'
                            >
                            Back</motion.button>
                </Link>
            </div>
        </AuthCard>
        </>

    )
}

export default Fail