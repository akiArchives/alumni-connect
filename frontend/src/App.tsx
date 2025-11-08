import Header from './components/Header'
import './App.css'

function App() {
  // TODO: For user authentication, use the backend API to get the user data
  const mockUser = {
    name: 'Lebron James',
    status: 'admin' as const
  }

  // If the user is logged in, show the header and the main content
  // Set the user to null to show the logged out state
  return (
    <>
      <Header user={mockUser} />
      <div className="main-content">



      </div>
    </>
  )
}

export default App
