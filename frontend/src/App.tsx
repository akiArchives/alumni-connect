import { useNavigate } from 'react-router-dom'
import './App.css'
import Navbar from './Placeholder-Navbar'
import { motion, AnimatePresence } from 'framer-motion'
import { useState, useEffect } from 'react'

function getCookie(name: string): string | null {
  const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'));
  return match ? decodeURIComponent(match[2]) : null;
}

function App() {

  const [message, setMessage] = useState('')
  const navigate = useNavigate()

  useEffect(() =>{
    const fetchProject = async () => {
      try {
        let res = await fetch("/api/protected",{
            method: "GET",
            credentials: "include",
        })

        if (res.status === 401) {
          const csrfRefresh = getCookie('csrf_refresh_token')

          let refreshRes = await fetch("/api/refreshCredentials", {
              method: "POST",
              credentials: "include",
              headers: {
                'X-CSRF-TOKEN': csrfRefresh || ''
              }
          })

          if(refreshRes.ok) {
            res = await fetch("/api/protected",{
                method: "GET",
                credentials: "include",
            })
          } else {
            navigate("/account/login")
          }
          
        }
        const data = await res.json()
        setMessage(data.logged_in_as)

      } catch (err) {
          console.error(err);
          setMessage('Error fetching protected route');
        }
    } 

    fetchProject()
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
