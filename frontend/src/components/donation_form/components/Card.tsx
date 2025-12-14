import React from "react";

interface CardProps {
  children?: React.ReactNode;
  currentStep: number;
  totalSteps?: number;
  onBack?: () => void;
  onNext?: () => void;
  onSubmit?: () => void;
  onBackToFundraiser?: () => void;
  isSubmitting?: boolean;
}

const Card = (props: CardProps) => {
  return (
    <div className="bg-white shadow-md rounded-lg flex flex-col gap-[20px] p-8">
      {/* step titles */}
      <div className="flex flex-row-auto">
        <div
          className={
            "flex-1 text-center font-semibold text-xl " +
            (props.currentStep === 1 ||
            props.currentStep === 2 ||
            props.currentStep === 3
              ? "text-maroon"
              : "text-[#909294]")
          }
        >
          1. Donor Information
        </div>
        <div
          className={
            "flex-1 text-center font-semibold text-xl " +
            (props.currentStep === 2 || props.currentStep === 3
              ? "text-maroon"
              : "text-[#909294]")
          }
        >
          2. Payment Method
        </div>
        <div
          className={
            "flex-1 text-center font-semibold text-xl " +
            (props.currentStep === 3 ? "text-maroon" : "text-[#909294]")
          }
        >
          3. Donation Summary
        </div>
      </div>
      {/* progress bar */}
      <div className="rounded-full bg-gray-200 h-2 w-full">
        <div
          className={
            "rounded-full bg-maroon h-2 " +
            (props.currentStep === 1
              ? "w-1/3"
              : props.currentStep === 2
              ? "w-2/3"
              : "w-full")
          }
        ></div>
      </div>
      {/* content */}
      <div className="flex flex-col gap-4">{props.children}</div>
      {/* buttons */}
      <div className="flex justify-end gap-4">
        {props.currentStep === 1 && props.onBackToFundraiser && (
          <button
            className="bg-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-400 transition"
            onClick={props.onBackToFundraiser}
          >
            Back to Fundraiser
          </button>
        )}
        {props.currentStep > 1 && (
          <button
            className="bg-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-400 transition"
            onClick={props.onBack}
          >
            Back
          </button>
        )}
        {props.currentStep < (props.totalSteps || 3) ? (
          <button
            className="bg-maroon text-white px-4 py-2 rounded-lg hover:bg-maroon/90 transition"
            onClick={props.onNext}
          >
            Next
          </button>
        ) : (
          <button
            className="bg-maroon text-white px-4 py-2 rounded-lg hover:bg-maroon/90 transition disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={props.onSubmit}
            disabled={props.isSubmitting}
          >
            {props.isSubmitting ? "Processing..." : "Proceed to Payment"}
          </button>
        )}
      </div>
    </div>
  );
};

export default Card;
