import React from "react";
import mascotImage from "../../assets/ALAB5.png";

const HomeHeroSection: React.FC = () => {
  return (
    <div className="bg-white flex items-center justify-center px-4 pb-15 pt-15 md:px-4">
      <div className="max-w-7xl w-full">
        <div className="grid grid-cols-1 lg:grid-cols-2 lg: items-center">
          {/* Left Side - Text Content */}
          <div className="flex flex-col justify-center pb-10">
            <h1 className="text-5xl pt-30 md:text-8xl font-extrabold text-[#9e2a2b] leading-none mb-6">
              Alumni
              <br />
              Connect
            </h1>
            <p className="text-lg md:text-xl text-gray-700 mb-8 font-medium">
              Advancing Alumni Initiatives, Empowering Communities.
            </p>

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-4">
              <button
                onClick={() => {
                  document
                    .getElementById("about-us")
                    ?.scrollIntoView({ behavior: "smooth" });
                }}
                className="cursor-pointer px-6 py-3 bg-[#911515] text-white font-semibold rounded-full hover:bg-maroon/90 transition duration-300"
              >
                About Us
              </button>
              <button
                onClick={() =>
                  document
                    .getElementById("quick-tutorial")
                    ?.scrollIntoView({ behavior: "smooth" })
                }
                className="cursor-pointer px-6 py-3 bg-[#F1B43C] text-[#911515] font-semibold rounded-full hover:bg-yellow-500 transition duration-300"
              >
                Quick Tutorial
              </button>
              <button
                onClick={() =>
                  document
                    .getElementById("featured-fundraisers")
                    ?.scrollIntoView({ behavior: "smooth" })
                }
                className="cursor-pointer px-6 py-3 bg-[#F1B43C] text-[#911515] font-semibold rounded-full hover:bg-yellow-500 transition duration-300"
              >
                Explore Fundraisers
              </button>
            </div>
          </div>

          {/* Right Side - Mascot/Image */}
          <div className="flex justify-center pt-10">
            <img
              src={mascotImage}
              alt="Alumni Connect Mascot"
              className="w-70 h-70 md:w-90 md:h
              -90 lg:w-110 lg:h-110 object-contain drop-shadow-2xl"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomeHeroSection;
