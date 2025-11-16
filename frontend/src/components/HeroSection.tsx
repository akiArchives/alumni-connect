import React from "react";
import graduates from "../assets/Side-Photo.png";
import logo from "../assets/iit-logo-stroke-II.webp";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import { useAuth } from "../Auth/auth_lib/context/auth_context";

const HeroSection: React.FC = () => {
  const navigate = useNavigate();
  const { user, loading } = useAuth();

  return (
    <div className="relative w-full overflow-hidden">
      {/* Navbar */}
      <nav className="absolute top-0 left-0 w-full flex items-center px-4 md:px-16 py-4 md:py-6 z-20">
        <div className="flex items-center gap-6 md:gap-12">
          {/* Logo */}
          <img
            src={logo}
            alt="Logo"
            className="h-8 sm:h-10 md:h-12 w-auto object-contain"
          />

          {/* Nav Links */}
          <ul className="flex gap-10 lg:gap-16 font-inter text-base md:text-lg font-medium">
            {[
              { name: "Home", path: "/home" },
              { name: "Fundraisers", path: "/fundraisers" }, // Put Path here of Fundraisers Page
              { name: "About", path: "" },
              { name: "Contact", path: "" },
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
          <h1 className="text-4xl sm:text-5xl lg:text-[64px] font-inter font-bold text-[#911515] leading-tight mb-10">
            Be Part of the Impact
          </h1>

          <p className="text-lg sm:text-xl md:text-2xl lg:text-[24px] font-inter font-semibold text-maroon/70 mb-10 leading-relaxed">
            Advancing Alumni Initiatives, <br className="hidden sm:block" />{" "}
            Empowering Communities.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
            <button
              onClick={() => {
                if (loading) return; // still resolving auth; no-op until known
                if (user) {
                  navigate("/fundraiserform");
                } else {
                  navigate("/login", { state: { from: "/fundraiserform" } });
                }
              }}
              id="Start Fundraiser Button"
              className="bg-[#911515] border-3 border-[#911515] text-white text-lg sm:text-xl lg:text-[18px] font-inter font-bold h-[44px] rounded-2xl flex items-center justify-center px-6 transition hover:bg-white hover:text-[#911515] hover:border-[#911515] hover:border-3 cursor-pointer"
            >
              Start a Fundraiser
            </button>

            <button
              onClick={() => navigate("/fundraisers")}
              id="Donate Now Button"
              className="bg-white border-2 border-[#F1B43C] text-[#F1B43C] text-lg sm:text-xl lg:text-[18px] font-inter font-bold h-[44px] rounded-2xl flex items-center justify-center px-6 transition hover:bg-[#F1B43C] hover:text-white cursor-pointer"
            >
              Donate Now
            </button>
          </div>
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
    </div>
  );
};

export default HeroSection;
