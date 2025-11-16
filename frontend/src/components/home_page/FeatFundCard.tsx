import type { Fundraiser } from "../../types/fundraiser";
import { useNavigate } from "react-router-dom";
import {
  calculateProgress,
  formatMoney,
  formatDate,
} from "../../utils/fundraiserUtils";
interface Props {
  fundraiser: Fundraiser;
  isLarge: boolean;
}
const FeatFundCard = ({ fundraiser, isLarge }: Props) => {
  const navigate = useNavigate();

  const handleCardClick = () => {
    // Navigate to fundraiser details page with the fundraiser ID
    navigate(`/fundraiser/${fundraiser.fundraiser_id}`);
  };

  // Get the proper image URL
  const getImageUrl = () => {
    if (!fundraiser.image) {
      return "/images/Placeholder Alt..png";
    }

    // Check if it's a full URL (Cloudinary) or a relative path (local)
    if (fundraiser.image.startsWith("http")) {
      return fundraiser.image;
    } else {
      return `${import.meta.env.VITE_API_URL || ""}/api/${fundraiser.image}`;
    }
  };

  const imageUrl = getImageUrl();

  return (
    <div
      className={
        " featured-card flex flex-col bg-white rounded-lg shadow-lg overflow-hidden border-[1px] border-[#AAAAAA] g-[11px]  " +
        (isLarge ? "md:row-span-2" : "")
      }
      onClick={handleCardClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          handleCardClick();
        }
      }}
    >
      <div
        className={
          "w-full bg-gray-200 flex-shrink-0 " +
          (isLarge ? "md:h-[70%]" : "md:h-[43%]")
        }
      >
        <img
          src={imageUrl}
          alt={"image of " + fundraiser.title}
          className="w-full h-full object-cover "
          onError={(e) => {
            e.currentTarget.src = "/images/Placeholder Alt..png";
          }}
        />
      </div>
      <div className=" flex flex-1 flex-col px-[44px] py-[10px] gap-y-[13px]">
        <div className="text-start ">
          <h2 className="leading-[28px]">{fundraiser.title}</h2>
          <p className="leading-[22px]">{fundraiser.organizer_name}</p>
        </div>

        <div className="grid grid-cols-2">
          <div>
            <h6 className="text-left">
              {formatMoney(fundraiser.money_raised)} raised
            </h6>
          </div>
          <div>
            <h6 className="text-right text-[#7C7C7C]">
              {fundraiser.goal_money
                ? `${formatMoney(fundraiser.goal_money)} goal`
                : fundraiser.goal_date
                ? formatDate(fundraiser.goal_date)
                : "No goal set"}
            </h6>
          </div>
        </div>
      </div>
      <div className="mt-auto">
        <div className="w-full bg-[#D37F7F] overflow-hidden rounded-b-lg h-3">
          <div
            className={"bg-[#800000] h-3 rounded-bl-lg"}
            style={{ width: `${calculateProgress(fundraiser)}%` }}
          />
        </div>
      </div>
    </div>
  );
};

export default FeatFundCard;
