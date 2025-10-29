import { Link } from 'react-router-dom'
import backIcon from '../assets/Back_Icon.svg'
import { motion } from 'motion/react'
import { useState } from 'react'

function SignUp() {

    const [first_name, setFirstName] = useState('')
    const [last_name, setLastName] = useState('')
    const [id_num, setIDNum] = useState('')
    const [year_grad, setYearGrad] = useState(1990)
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [password2, setPassword2] = useState('')

    const userData = { first_name, last_name, id_num, year_grad, email, password };

    function handleSubmit(e: React.FormEvent){
        e.preventDefault()
        if(password !== password2){
            console.warn("Password not the same")
            setPassword('')
            setPassword2('')
            return;
        } else {
            fetch('/api/signup', {
                method: "POST",
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(userData)
            })
            .then(async (res) => {
                const data: {msg?: string, error?: string} = await res.json();
                if (res.ok) {
                    console.log(data.msg)
                } else {
                    console.error(data.error)
                }
            })
            .catch((err) => console.error("Server error: " + err.message));
        }  
    }
    
    return(
        <>
        <form onSubmit={handleSubmit}
                className='grid grid-cols-1 sm:gap-x-10 lg:gap-x-10 xl:gap-x-12 gap-y-10 sm:grid-cols-6'
        >
            
            <h1 className='sm:col-span-full text-center text-3xl text-gray-500'>SIGN UP</h1>

            <div className='sm:col-span-3 '>
                <motion.input whileTap={{scale: .99}} whileHover={{scale: 1.025}}
                    type="text" placeholder='First Name' value={first_name} onChange={(e) => setFirstName(e.target.value)}
                    className="block h-12 w-full rounded-lg bg-black/5 px-3 py-1.5
                            text-base hover:bg-sky-200 hover:outline-sky-400
                            text-black outline-2 -outline-offset-1 outline-black/10 
                            placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 
                            focus:outline-indigo-500 sm:text-xl/6" />
            </div>

            <div className='sm:col-span-3'>
                <motion.input whileTap={{scale: .99}} whileHover={{scale: 1.025}}
                    type="text" placeholder='Last Name' value={last_name} onChange={(e) => setLastName(e.target.value)}
                    className="block w-full h-12 rounded-lg bg-black/5 px-3 py-1.5 text-base 
                        hover:bg-sky-200 hover:outline-sky-400 text-black outline-2 -outline-offset-1 
                        outline-black/10 placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 
                        focus:outline-indigo-500 sm:text-xl/6" />
            </div>

            <div className='sm:col-span-3'>
                <motion.input whileTap={{scale: .99}} whileHover={{scale: 1.025}}
                    type="text" placeholder='ID Number' value={id_num} onChange={(e) => setIDNum(e.target.value)}
                    className="block w-full h-12 rounded-lg bg-black/5 px-3 py-1.5 
                        text-base hover:bg-sky-200 hover:outline-sky-400 text-black 
                        outline-2 -outline-offset-1 outline-black/10 placeholder:text-gray-500 
                        focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500 
                        sm:text-xl/6" />
            </div>

            <div className='sm:col-span-3'>
                <motion.input whileTap={{scale: .99}} whileHover={{scale: 1.025}}
                    type="text" placeholder='Year Graduated' value={year_grad} onChange={(e) => setYearGrad(parseInt(e.target.value) || 1970)}
                    className="block h-12 w-full rounded-lg bg-black/5 px-3 py-1.5 
                        text-base hover:bg-sky-200 hover:outline-sky-400 text-black 
                        outline-2 -outline-offset-1 outline-black/10 placeholder:text-gray-500 
                        focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500 sm:text-xl/6" />
            </div>

            <div className='sm:col-span-full'>
                <motion.input whileTap={{scale: .99}} whileHover={{scale: 1.025}}
                    type="text" placeholder='Email' value={email} onChange={(e) => setEmail(e.target.value)}
                    className="block w-full h-12 rounded-lg bg-black/5 px-3 py-1.5 
                        text-base hover:bg-sky-200 hover:outline-sky-400 
                        text-black outline-2 -outline-offset-1 outline-black/10 
                        placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 
                        focus:outline-indigo-500 sm:text-xl/6" />
            </div>

            <div className='sm:col-span-3'>
                <motion.input whileTap={{scale: .99}} whileHover={{scale: 1.025}}
                    type="password" placeholder='Password' value={password} onChange={(e) => setPassword(e.target.value)}
                    className="block w-full h-12 rounded-lg bg-black/5 px-3 py-1.5
                        text-base hover:bg-sky-200 hover:outline-sky-400 
                        text-black outline-2 -outline-offset-1 outline-black/10 
                        placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 
                        focus:outline-indigo-500 sm:text-xl/6" />
            </div>

            <div className='sm:col-span-3'>
                <motion.input whileTap={{scale: .99}} whileHover={{scale: 1.025}}
                    type="paswword" placeholder='Repeat Password' value={password2} onChange={(e) => setPassword2(e.target.value)}
                    className="block w-full h-12 rounded-lg bg-black/5 px-3 
                        py-1.5 text-base hover:bg-sky-200 hover:outline-sky-400 
                        text-black outline-2 -outline-offset-1 outline-black/10 
                        placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 
                        focus:outline-indigo-500 sm:text-xl/6" />
            </div>

            <div className='sm:col-span-3'>
                <Link to={"/account/login"}>
                    <motion.button whileTap={{scale: .90}} whileHover={{scale: 1.03}}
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
                <motion.button whileTap={{scale: .90}} whileHover={{scale: 1.03}}
                        type='submit'
                        className='bg-red-900 rounded-lg p-2 text-2xl 
                            text-white w-full hover:bg-black/80 cursor-pointer'>
                            Sign Up</motion.button>


            </div>
        </form>
            
        </>
    )
}

export default SignUp