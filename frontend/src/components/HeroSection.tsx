import React from "react";
import graduates from "../assets/Side-Photo.png";
import logo from "../assets/iit-logo-stroke-II.webp";

const HeroSection: React.FC = () => {
  return (
    <div className="relative w-full">
      {/* Navbar */}
      <nav className="absolute top-0 left-0 w-full flex items-center px-4 md:px-16 md:py-6 z-20">
        <div className="flex items-center w-full md:gap-20">
          <img
            src={logo}
            alt="Logo"
            className="h-10 md:h-12 w-auto object-contain"
          />

          <ul className="hidden md:flex gap-6 lg:gap-14 font-inter text-base md:text-lg lg:text-xl font-normal tracking-wide">
            <li>
              <a
                href="#"
                className="text-maroon hover:text-maroon hover:underline"
              >
                Home
              </a>
            </li>
            <li>
              <a
                href="#"
                className="text-maroon hover:text-maroon hover:underline"
              >
                Fundraisers
              </a>
            </li>
            <li>
              <a
                href="#"
                className="text-maroon hover:text-maroon hover:underline"
              >
                About
              </a>
            </li>
            <li>
              <a
                href="#"
                className="text-maroon hover:text-maroon hover:underline"
              >
                Contact
              </a>
            </li>
          </ul>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="w-full h-screen flex flex-col md:flex-row items-center justify-between bg-white relative overflow-hidden">
        {/* Left Text Content */}
        <div className="w-1/2 pl-32 z-10">
          <h1 className="text-[96px] font-inter font-bold text-[#911515] leading-tight mb-6">
            Be Part of the Impact
          </h1>

          <p className="text-[32px] font-inter font-semibold text-maroon/55 mb-8 leading-relaxed">
            Advancing Alumni Initiatives, <br /> Empowering Communities.
          </p>

          <div className="flex gap-4">
            <button
              id="Start Fundraiser Button"
              className="bg-[#911515] text-white text-[27px] font-inter font-bold w-[286px] h-[56px] rounded-2xl flex items-center justify-center px-6 transition hover:bg-white hover:text-[#911515] hover:border-[#911515] hover:border-2 focus:outline-none"
            >
              <span className="translate-y-[2px]">Start a Fundraiser</span>
            </button>

            <button
              id="Donate Now Button"
              className="bg-white border-3 border-[#F1B43C] text-[#F1B43C] text-[27px] font-inter font-bold w-[218px] h-[56px] rounded-2xl flex items-center justify-center px-6 transition hover:bg-[#F1B43C] hover:text-white focus:outline-none hover:border-[#F1B43C]"
            >
              <span className="translate-y-[2px]">Donate Now</span>
            </button>
          </div>
        </div>

        {/* Right Slanted Image */}
        <div className="relative w-1/2 h-full overflow-hidden">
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
