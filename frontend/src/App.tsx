import Header from './components/Header'
import './App.css'

function App() {


  // Mock user - set to null to show logged out state
  const mockUser = {
    name: 'John Doe',
    status: 'verified' as const
  }

  // If the user is logged in, show the header and the main content
  // Set the user to null to show the logged out state
  return (
    <>
      <Header user={null} />
      <div className="main-content">



      </div>
    </>
  )
}

export default App
