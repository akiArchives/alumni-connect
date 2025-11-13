import React from "react";

interface LastStepProps {
  onGoHome: () => void;
}

const LastStep: React.FC<LastStepProps> = ({ onGoHome }) => {
  return (
    <div className="flex flex-col items-center justify-center py-12 space-y-6">
      {/* Success Icon */}
      <div className="flex justify-center">
        <svg
          width="94"
          height="94"
          viewBox="0 0 94 94"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <mask
            id="mask0_489_4095"
            style={{ maskType: "alpha" }}
            maskUnits="userSpaceOnUse"
            x="0"
            y="0"
            width="94"
            height="94"
          >
            <rect width="94.0002" height="94.0002" fill="#D9D9D9" />
          </mask>
          <g mask="url(#mask0_489_4095)">
            <path
              d="M41.222 67.7575L71.0866 37.7949L62.372 28.8844L41.222 50.0345L31.1365 39.9491L22.324 48.8595L41.222 67.7575ZM46.9991 90.67C40.9517 90.67 35.2572 89.5407 29.9155 87.2821C24.5745 85.0228 19.9374 81.9267 16.0045 77.9937C12.0715 74.0607 8.97532 69.4237 6.71605 64.0826C4.45743 58.7409 3.32812 53.0464 3.32812 46.9991C3.32812 40.9348 4.45939 35.2409 6.72193 29.9175C8.98511 24.594 12.0865 19.9603 16.026 16.0162C19.9655 12.0728 24.6025 8.97206 29.937 6.71409C35.2722 4.45678 40.9596 3.32812 46.9991 3.32812C53.0627 3.32812 58.756 4.45678 64.0787 6.71409C69.4015 8.97206 74.0352 12.0734 77.98 16.0182C81.9247 19.9629 85.0261 24.5976 87.284 29.9224C89.5414 35.2471 90.67 40.9419 90.67 47.0069C90.67 53.0725 89.5414 58.7651 87.284 64.0846C85.0261 69.4034 81.9254 74.0326 77.9819 77.9722C74.0378 81.9117 69.4041 85.013 64.0807 87.2762C58.7573 89.5387 53.0634 90.67 46.9991 90.67Z"
              fill="#4EBD66"
            />
          </g>
        </svg>
      </div>

      {/* Success Message */}
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold text-[#4EBD66]">Done!</h2>
        <p className="text-gray-700 text-base max-w-md px-4">
          Fundraising creation request completed! Please check your email for
          confirmation and updates.
        </p>
      </div>

      {/* Home Button */}
      <div className="flex flex-row-reverse">
        <button
          onClick={onGoHome}
          className="flex items-center gap-2 px-6 py-3 bg-[#9E2A2B] text-white rounded-lg text-base hover:bg-[#6c1b1c] transition-colors mt-8"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M6 14.6673V8.00065H10V14.6673M2 6.00065L8 1.33398L14 6.00065V13.334C14 13.6876 13.8595 14.0267 13.6095 14.2768C13.3594 14.5268 13.0203 14.6673 12.6667 14.6673H3.33333C2.97971 14.6673 2.64057 14.5268 2.39052 14.2768C2.14048 14.0267 2 13.6876 2 13.334V6.00065Z"
              stroke="#F5F5F5"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Home
        </button>
      </div>
    </div>
  );
};

export default LastStep;
