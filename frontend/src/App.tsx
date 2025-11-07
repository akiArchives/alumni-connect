import './App.css';
import Navbar from './Placeholder-Navbar';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';
import { useAuth } from './Auth/auth_lib/context/auth_context';

function App() {
  const { user } = useAuth();
  const [message, setMessage] = useState('Hello');

  useEffect(() => {
    setMessage(user ? user.name : 'Hello');
  }, [user]);

  return (
    <>
      <header className="absolute inset-x-0 top-0 z-50 bg-red-800 text-white">
        <Navbar />
      </header>

      <AnimatePresence mode="wait">
        <motion.main
          className="relative pt-20 m-auto"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
        >
          <section className="bg-red-900 flex justify-center py-6">
            <h1 className="text-2xl text-white">{message}</h1>
          </section>
        </motion.main>
      </AnimatePresence>
    </>
  );
}

export default App;