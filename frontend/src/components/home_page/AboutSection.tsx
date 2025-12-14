import React from "react";

const AboutSection: React.FC = () => {

  return (
    <section id="about-us" className="relative left-1/2 right-1/2 ml-[-50vw] mr-[-50vw] w-screen bg-[#FFF7E6] py-8 scroll-mt-28">
      <div className="max-w-6xl mx-auto text-center px-4">
        <h2 className="text-3xl font-bold text-[#9e2a2b] mb-4">About Alumni Connect</h2>
        <p className="text-lg text-gray-700 max-w-3xl mx-auto mb-6">
          Alumni Connect brings alumni, supporters, and communities together to fund meaningful initiatives.
          We help people start campaigns, discover causes, and measure impact.
        </p>

        <div className="flex flex-col sm:flex-row justify-center gap-4 mb-6">
          <div className="p-4 bg-white rounded-lg shadow-sm w-full sm:w-1/3">
            <h3 className="font-semibold">Our Mission</h3>
            <p className="text-sm text-gray-600 mt-1">Support alumni-led projects that create lasting value.</p>
          </div>
          <div className="p-4 bg-white rounded-lg shadow-sm w-full sm:w-1/3">
            <h3 className="font-semibold">What We Do</h3>
            <p className="text-sm text-gray-600 mt-1">Host fundraisers, share updates, and connect contributors.</p>
          </div>
          <div className="p-4 bg-white rounded-lg shadow-sm w-full sm:w-1/3">
            <h3 className="font-semibold">Impact</h3>
            <p className="text-sm text-gray-600 mt-1">Transparent progress and stories from beneficiaries.</p>
          </div>
        </div>

        {/* <div>
          <button
            onClick={() => navigate("/about")}
            className="px-6 py-3 bg-[#911515] text-white rounded-full font-medium"
          >
            Learn more
          </button>
        </div> */}
      </div>
    </section>
  );
};

export default AboutSection;