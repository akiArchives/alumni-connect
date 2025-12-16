import React from "react";
import graduates from "../assets/Side-Photo.png";
import logo from "../assets/iit-logo-stroke-II.webp";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import { useAuth } from "../Auth/auth_lib/context/auth_context";

const HeroSection: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleStartFundraiser = () => {
    if (user) {
      navigate("/fundraiserform");
    } else {
      // Pass redirect URL so user is redirected to fundraiser form after login
      navigate("/login?redirect=/fundraiserform");
    }
  };

  return (
    <div className="relative w-full overflow-hidden">
      {/* Navbar */}
      <nav className="absolute top-0 left-0 w-full flex items-center px-4 md:px-16 py-4 md:py-6 z-20 sm:bg-white/50 lg:bg-white/0">
        <div className="flex items-center gap-6 md:gap-12">
          {/* Logo */}
          <img
            src={logo}
            alt="Logo"
            className="h-8 sm:h-10 md:h-12 w-auto object-contain"
          />

          {/* Nav Links */}
          <ul className="flex gap-10 lg:gap-16 font-inter text-sm md:text-base font-medium">
            {[
              { name: "Home", path: "/home" },
              { name: "Fundraisers", path: "/fundraisers" }, // Put Path here of Fundraisers Page
              { name: "FAQs", path: "" },
            ].map((item) => (
              <li key={item.name}>
                <Link
                  to={item.path}
                  className="text-maroon hover:text-maroon/80 hover:underline transition"
                >
                  {item.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="w-full min-h-screen flex flex-col-reverse md:flex-row items-center justify-between bg-white relative overflow-hidden">
        {/* Left Content */}
        <div className="w-full md:w-1/2 px-6 sm:px-12 md:pl-24 lg:pl-16 py-12 md:py-0 text-center md:text-left z-10">
          <h1 className="text-4xl sm:text-5xl lg:text-[64px] font-inter font-extrabold text-[#911515] leading-tight mb-10">
            Be Part of the Impact
          </h1>

          <p className="text-lg sm:text-xl md:text-2xl lg:text-[24px] font-inter font-medium text-grey/70 mb-10 leading-relaxed">
            Advancing Alumni Initiatives, <br className="hidden sm:block" />{" "}
            Empowering Communities.
          </p>

          {user?.is_admin ? (
            <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start disabled:cursor-not-allowed">
              <button
                onClick={handleStartFundraiser}
                id="Start Fundraiser Button"
                disabled={user?.is_admin}
                className="bg-[#911515] border-3 border-[#911515] text-white text-lg sm:text-xl lg:text-[18px] font-inter font-bold h-[44px] rounded-2xl flex items-center justify-center px-6 transition hover:bg-white hover:text-[#911515] hover:border-[#911515] hover:border-3 cursor-pointer"
              >
                Admin Dashboard
              </button>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start disabled:cursor-not-allowed">
              <button
                onClick={handleStartFundraiser}
                id="Start Fundraiser Button"
                disabled={user?.is_admin}
                className="bg-[#911515] border-3 border-[#911515] text-white text-lg sm:text-xl lg:text-[18px] font-inter font-bold h-[44px] rounded-2xl flex items-center justify-center px-6 transition hover:bg-white hover:text-[#911515] hover:border-[#911515] hover:border-3 cursor-pointer"
              >
                Start a Fundraiser
              </button>

              <button
                onClick={() => navigate("/fundraisers")}
                id="Donate Now Button"
                disabled={user?.is_admin}
                className="bg-white border-3 border-[#F1B43C] text-[#F1B43C] disabled:cursor-not-allowed text-lg sm:text-xl lg:text-[18px] font-inter font-bold h-[44px] rounded-2xl flex items-center justify-center px-6 transition hover:bg-[#F1B43C] hover:text-white cursor-pointer"
              >
                Donate Now
              </button>
            </div>
          )}
          
        </div>

        {/* Right Image */}
        <div className="relative w-full md:w-1/2 h-[300px] sm:h-[400px] md:h-screen overflow-hidden">
          <img
            src={graduates}
            alt="Graduates"
            className="w-full h-full object-cover clip-slant"
          />
        </div>
      </section>

            

      <section className="w-full bg-[#FFF7E6] py-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-center gap-6 md:gap-12 text-[#4C3D24] text-base font-medium font-inter">

          <div className="flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 stroke-[#4C3D24]" fill="none" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            <span>No platform fee for fundraisers</span>
          </div>

          <span className="hidden md:block text-xl tracking-widest text-[#4C3D24]/40">············</span>

          <div className="flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 stroke-[#4C3D24]" fill="none" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>Real-time donation tracking</span>
          </div>

          
          <span className="hidden md:block text-xl tracking-widest text-[#4C3D24]/40">············</span>

          <div className="flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 stroke-[#4C3D24]" fill="none" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span><span className="font-semibold">8K+</span> campaigns supported yearly</span>
          </div>

        </div>
      </section>

      
      <section className="px-6 py-16 max-w-5xl mx-auto">
        <h2 className="text-2xl font-semibold mb-6">Getting Started Checklist</h2>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="p-5 bg-white rounded-2xl border hover:shadow-md transition">
            <h3 className="font-semibold text-lg">Complete your profile</h3>
            <p className="text-sm text-gray-600 mt-1">Add your batch year, chapter, and contact info.</p>
          </div>

          <div className="p-5 bg-white rounded-2xl border hover:shadow-md transition">
            <h3 className="font-semibold text-lg">Verify your email</h3>
            <p className="text-sm text-gray-600 mt-1">Secure your account and unlock features.</p>
          </div>

          <div className="p-5 bg-white rounded-2xl border hover:shadow-md transition">
            <h3 className="font-semibold text-lg">Link a payment method</h3>
            <p className="text-sm text-gray-600 mt-1">Donate easily via GCash, Bank, or PayPal.</p>
          </div>

          <div className="p-5 bg-white rounded-2xl border hover:shadow-md transition">
            <h3 className="font-semibold text-lg">Browse fundraisers</h3>
            <p className="text-sm text-gray-600 mt-1">Find causes that matter to you.</p>
          </div>
        </div>
      </section>


    </div>
  );
};

export default HeroSection;
