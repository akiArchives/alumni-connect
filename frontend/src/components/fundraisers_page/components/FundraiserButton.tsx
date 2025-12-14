import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../Auth/auth_lib/context/auth_context";
import plusIcon from "../../../assets/plus.png";

const FundraiserButton = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleStartFundraiser = () => {
    if (!user) {
      navigate("/login");
    } else {
      navigate("/fundraiserform");
    }
  };

  return (
    <div className="fixed right-8 bottom-8 z-50">
      <button
        onClick={handleStartFundraiser}
        className="w-14 h-14 bg-[#8B0000] text-white rounded-full 
                   hover:bg-[#600000] active:scale-95 
                   transition-all duration-200 shadow-lg hover:shadow-xl
                   flex items-center justify-center"
      >
        <img src={plusIcon} alt="Start a Fundraiser" className="w-6 h-6 invert" />
      </button>
    </div>
  );
};

export default FundraiserButton;
