import React from "react";

interface CardProps {
  children?: React.ReactNode;
}
const Card = (props: CardProps) => {
  return (
    <div className="bg-white shadow-md rounded-lg flex flex-col gap-[20px] p-8">
      {/* step titles */}
      <div className="flex flex-row-auto">
        <div className="flex-1 text-center font-semibold text-[#909294] text-2xl">
          1. Donor Information
        </div>
        <div className="flex-1 text-center font-semibold text-[#909294] text-2xl">
          2. Donation Summary
        </div>
        <div className="flex-1 text-center font-semibold text-[#909294] text-2xl">
          3. Payment Method
        </div>
      </div>
      {/* progress bar */}
      <div className="rounded-full bg-gray-200 h-2 w-full">
        <div className="rounded-full bg-maroon h-2 w-1/3"></div>
      </div>
      {/* content */}
      <div className="flex flex-col gap-4">{props.children}</div>
      {/* buttons */}
      <div className="flex justify-end gap-4">
        <button className="bg-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-400 transition">
          Back
        </button>
        <button className="bg-maroon text-white px-4 py-2 rounded-lg hover:bg-maroon/90 transition">
          Next
        </button>
      </div>
    </div>
  );
};

export default Card;
