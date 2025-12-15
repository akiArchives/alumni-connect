import { useNavigate } from "react-router-dom";
import type { Fundraiser } from "../../../types/fundraiser";
import {
  formatMoney,
  calculateProgress,
  formatDate,
} from "../../../utils/fundraiserUtils";
import "../FundraisersPage.css";
interface CardProps {
  fundraiser: Fundraiser;
  small?: boolean;
}

const FundraiserCard = ({ fundraiser, small }: CardProps) => {
  const navigate = useNavigate();

  const handleCardClick = () => {
    // Navigate to fundraiser details page with the fundraiser ID
    navigate(`/fundraiser/${fundraiser.fundraiser_id}`);
  };

  const isDurationBased = !fundraiser.goal_money;

  return (
    <>
      <div
        className="flex flex-col featured-card gap-2 border border-gray-300 rounded-lg overflow-hidden shadow-md h-full w-full"
        onClick={handleCardClick}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            handleCardClick();
          }
        }}
      >
        <div className="rounded-t-lg overflow-hidden h-[60%] ">
          <img
            src={fundraiser.image || "/images/Placeholder Alt..png"}
            alt={"image of " + fundraiser.title}
            className="w-full h-full object-cover "
            onError={(e) => {
              e.currentTarget.src = "/images/Placeholder.png";
            }}
          />
        </div>
        <div className="px-4 py-1 flex flex-col gap-1 grow">
          <div className="text-start ">
            <h2 className={`leading-7 ${small ? "h2-small" : ""}`}>
              {fundraiser.title}
            </h2>
            <p className={`leading-[22px] ${small ? "p-small" : ""}`}>
              {fundraiser.organizer_name}
            </p>
          </div>

          <div className="grid grid-cols-2 mt-auto">
            <div>
              <h6 className={`text-left ${small ? "h6-small" : "text-[15px]"}`}>
                {formatMoney(fundraiser.money_raised)} raised
              </h6>
            </div>
            <div>
              <h6
                className={`text-right text-[#7C7C7C] ${
                  small ? "h6-small" : "text-[15px]"
                }`}
              >
                {fundraiser.goal_money
                  ? `${formatMoney(fundraiser.goal_money)} goal`
                  : fundraiser.goal_date
                  ? `ends in ${formatDate(fundraiser.goal_date)}`
                  : "No end date"}
              </h6>
            </div>
          </div>
        </div>
        <div className="mt-auto">
          <div
            className={`w-full overflow-hidden rounded-b-lg h-3 ${
              isDurationBased ? "bg-[#E0E0E0]" : "bg-[#D37F7F]"
            }`}
          >
            <div
              className={`h-3 rounded-bl-lg ${isDurationBased ? "bg-[#F9A825]" : "bg-[#800000]"}`}
              style={{ width: `${calculateProgress(fundraiser)}%` }}
            />
          </div>
        </div>
      </div>
    </>
  );
};

export default FundraiserCard;
