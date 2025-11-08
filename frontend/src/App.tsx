import { useState } from 'react'
import Header from './components/Header'
import './App.css'

function App() {


  // Mock user - set to null to show logged out state
  const mockUser = {
    name: 'John Doe',
    status: 'verified' as const
  }

  return (
    <>
      <Header user={mockUser} />
      <div className="main-content">



      </div>
    </>
  )
}

export default App
