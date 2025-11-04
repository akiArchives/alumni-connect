import { useNavigate } from 'react-router-dom'
import './App.css'
import Navbar from './Placeholder-Navbar'
import { motion, AnimatePresence } from 'framer-motion'
import { useState, useEffect } from 'react'
import { getUserAuth } from './Auth/auth_lib/auth_userCookie'

function App() {

  const [message, setMessage] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    const fetchUserAuth = async () => {
      try {
        const data = await getUserAuth()
        setMessage(data.logged_in_as || 'Unknown') // Set the message with user info
      } catch (err) {
        console.error(err)
        navigate('/account/login') // Navigate to login if there's an error
      }
    }
    fetchUserAuth()
  }, [])

  return (
    <>
    <header className='absolute inset-x-0 top-0 z-50 bg-red-800 text-white'>
      <Navbar/>
    </header>
    
    <AnimatePresence mode='wait'>
      <motion.main className=' relative pt-20 m-auto'
            initial={{ opacity: 1, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}>
        <div className='bg-red-900 flex justify-center'>
          <h1 className='text-2xl text-white'>{message}</h1>
        </div>
      
      </motion.main>
    </AnimatePresence>
    </>
    
  )
}

export default App
