import React from "react";
import warningIcon from "../../assets/warning-icon.png";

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
          <img
            src={warningIcon}
            alt="Warning"
            className="h-6 w-6 mr-4"
          />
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
