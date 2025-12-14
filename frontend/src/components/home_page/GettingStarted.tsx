import React from "react";

const GettingStarted: React.FC = () => {

  return (
    <section className="featured-section w-full justify-center px-4 py-16 max-w-7xl mx-auto">
      <h2 className="text-2xl font-semibold mb-6">Getting Started</h2>

      <div className="grid md:grid-cols-3 gap-6">
        <div className="p-5 bg-white rounded-2xl border hover:shadow-md transition">
          <h3 className="font-semibold">Create an account</h3>
          <p className="text-sm text-gray-600 mt-1">Sign up to join the community and manage contributions.</p>
        </div>

        <div className="p-5 bg-white rounded-2xl border hover:shadow-md transition">
          <h3 className="font-semibold">Explore campaigns</h3>
          <p className="text-sm text-gray-600 mt-1">Browse featured fundraisers and find causes to support.</p>
        </div>

        <div className="p-5 bg-white rounded-2xl border hover:shadow-md transition">
          <h3 className="font-semibold">Start a fundraiser</h3>
          <p className="text-sm text-gray-600 mt-1">Create your own campaign and invite others to contribute.</p>
        </div>
      </div>

    </section>
  );
};

export default GettingStarted;