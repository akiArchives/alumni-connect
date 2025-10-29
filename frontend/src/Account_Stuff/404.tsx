import { motion } from "motion/react"
import { Link } from "react-router-dom"

function Fail() {
    return(
        <>
        <div className="col-span-full">
            <h1>Something Went Wrong</h1>
        </div>

        <div className="col-span-full">
            <Link to={"/account/signup"}>
                <motion.button whileTap={{scale: .90}} whileHover={{translateY:-2 , scale: 1.03}}
                        className='bg-red-900 rounded-lg p-2 text-2xl hover:bg-black/80 text-white w-full flex items-center justify-center cursor-pointer'>Back</motion.button>
            </Link>
        </div>
        
        </>
        


    )
}

export default Fail