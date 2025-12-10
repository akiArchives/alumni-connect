import React from "react";

interface UnapprovedBannerProps {
  isVisible: boolean;
}

const UnapprovedBanner: React.FC<UnapprovedBannerProps> = ({ isVisible }) => {
  if (!isVisible) return null;

  return (
    <div
      className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-4 mb-4 mx-auto max-w-7xl"
      role="alert"
    >
      <div className="flex items-center">
        <div className="py-1">
          <svg
            className="fill-current h-6 w-6 text-yellow-500 mr-4"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
          >
            <path d="M2.93 17.07A10 10 0 1 1 17.07 2.93 10 10 0 0 1 2.93 17.07zm12.73-1.41A8 8 0 1 0 4.34 4.34a8 8 0 0 0 11.32 11.32zM9 11V9h2v6H9v-4zm0-6h2v2H9V5z" />
          </svg>
        </div>
        <div>
          <p className="font-bold">Pending Approval</p>
          <p className="text-sm">
            This fundraiser has not been approved yet.
          </p>
        </div>
      </div>
    </div>
  );
};

export default UnapprovedBanner;
