import Header from "./components/Header";
import "./App.css";
import { useAuth } from "./Auth/auth_lib/context/auth_context";
import { motion } from "motion/react";
import HomePage from "./components/home_page/HomePageContent";

function App() {
  const { user, logout } = useAuth(); //user authentication returns full name

  function handleClick() {
    try {
      logout();
    } catch (err) {
      console.error(err);
    }
  }
  // TODO: For user authentication, use the backend API to get the user data
  const mockUser = {
    name: "Lebron James",
    status: "admin" as const,
  };

  // If the user is logged in, show the header and the main content
  // Set the user to null to show the logged out state

  return (
    <>
      
      <Header user={user} />
      <div className="main-content min-h-screen flex flex-col items-center">
        <div>
          <HomePage />
          <motion.button
            whileTap={{ scale: 0.9 }}
            whileHover={{ scale: 1.02 }}
            onClick={handleClick}
            className="bg-white rounded-lg p-2 text-xl
                              text-black w-full hover:bg-red-900 hover:text-white cursor-pointer"
          >
            Logout
          </motion.button>
        </div>
      </div>
    </>
  );
}

export default App;
