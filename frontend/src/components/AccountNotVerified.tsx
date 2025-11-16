import { useNavigate } from "react-router-dom";
import IconButton from "../assets/Icon_Button.svg";

interface AccountNotVerifiedProps {
  message?: string;
}

export default function AccountNotVerified({
  message = "Sorry, your account isn't verified yet. Please wait for an account verification email before creating a fundraiser.",
}: AccountNotVerifiedProps) {
  const navigate = useNavigate();

  return (
    <div className=" w-full flex flex-col items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full items-start mb-4">
        <div>
          <h1 className="text-lg font-semibold text-[#800000]">
            START A FUNDRAISER
          </h1>
        </div>
      </div>
      <div className=" flex flex-col w-full bg-red-50 border border-red-200 rounded-lg p-6 mb-6">
        <div className="">
          <div className="flex flex-row justify-center">
            {/* Alert Icon */}
            <div className="w-[60%] flex flex-row">
              <div className=" content-center">
                <div className="self-center">
                  <img src={IconButton} alt="Alert" className="h-6 w-6 " />
                </div>
              </div>
              {/* Alert Message */}
              <div className="ml-3 flex-1">
                <p className="text-base text-red-800">{message}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Back Button */}
        <div className="flex justify-end">
          <button
            onClick={() => navigate("/home")}
            className="bg-[#9E2A2B] hover:bg-[#c55052] text-white font-medium py-2 px-6 rounded-md transition duration-200 ease-in-out transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
          >
            Back
          </button>
        </div>

        {/* Additional Info (Optional) TO DO: add other info and option to resend verification email */}
      </div>
    </div>
  );
}
