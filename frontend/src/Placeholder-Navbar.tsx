import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import iitLogo from "./assets/iit-logo2.svg";
import { motion } from "motion/react";
import { useLogout } from "./Auth/auth_lib/auth_userCookie";

function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  async function handleClick() {
    try {
      const data = await useLogout()
      console.log(data.msg || "Logged out successfully");
      navigate("/account/login")
    } catch (err) {
          console.error(err);
    }
  }

  return (
    <>
    <nav className="navbar flex items-center justify-between px-6 py-4">
        <div className="brand text-[40px] flex">
            <Link to="/">
                <img src={iitLogo} alt="Logo" />
            </Link>
        </div>

        <div className="flex md:hidden">
            <motion.button type="button" whileHover={{scale: 1.1}} whileTap={{scale: 1, color: "gray"}}
                className="-m-2.5 inline-flex items-center justify-center rounded-md p-2.5 text-gray-200
                          hover:bg-black/20 focus:bg-black/40"
                onClick={() => setMobileMenuOpen(true)}>
                <span className="sr-only">Open main menu</span>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden="true" className="size-10">
                    <path d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
            </motion.button>
        </div>

        <div className="navbar-nav hidden md:flex">
          <ul className="flex items-center gap-[3vw] text-[18px]">
            <li>Home</li>
            <li>Fundraisers</li>
            <li>About</li>
            <li>Contact</li>
            <li>
                <motion.button whileTap={{scale: .90}} whileHover={{scale: 1.02}}
                        onClick={handleClick} className='bg-white rounded-lg p-2 text-xl 
                            text-gray-900 w-full hover:bg-red-900 hover:text-white cursor-pointer'>
                            Logout</motion.button>
            </li>
          </ul>
        </div>
    </nav>

      <dialog
        open={mobileMenuOpen} 
        className=" backdrop:bg-transparent fixed inset-0 z-50 w-full overflow-y-auto bg-red-950 p-6 lg:hidden"
      >
        <div className="flex items-center justify-between">
          <h1 className="text-[36px] text-white">MSU-IIT</h1>
          <button
            type="button"
            className="-m-2.5 rounded-md p-2.5 text-gray-200"
            onClick={() => setMobileMenuOpen(false)}
          >
            <span className="sr-only">Close menu</span>
            <svg
              viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden="true" className="size-6">
              <path d="M6 18 18 6M6 6l12 12" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>

        <ul className="mt-6 space-y-4 text-[18px] text-white">
          <li>Home</li>
          <li>Fundraisers</li>
          <li>About</li>
          <li>Contact</li>
          <li>
            <motion.button whileTap={{scale: .90}} whileHover={{scale: 1.02}}
                        onClick={handleClick} className='bg-white rounded-lg p-2 text-xl 
                            text-gray-900 w-full hover:bg-red-900 hover:text-white cursor-pointer'>
                            Logout</motion.button>
          </li>
        </ul>
      </dialog>
    </>
  );
}

export default Navbar;