import type { Update } from "../../types/update";
import { useNavigate } from "react-router-dom";

interface UpdCardProp {
  update: Update;
}

const FundUpdCard = ({ update }: UpdCardProp) => {
  const navigate = useNavigate();

  const handleCardClick = () => {
    // Navigate to  the fundraiser details page with the fundraiser ID
    navigate(`/fundraiser/${update.fundraiser_id}`);
  };

  // Get the first image from the update, or use placeholder
  const mainImage =
    update.images && update.images.length > 0
      ? update.images[0].file_path
      : "/images/Placeholder.png";

  return (
    <div className="updates-card w-full">
      <div className="h-[37%] shrink-0">
        <img
          src={mainImage}
          alt={`Update: ${update.title}`}
          className="object-cover w-full h-full"
          onClick={handleCardClick}
          onError={(e) => {
            e.currentTarget.src = "/images/Placeholder.png";
          }}
        />
      </div>
      <div className="flex-1 flex flex-col p-4 gap-[13px] overflow-y-auto">
        <div>
          <div className="text-start">
            <h2 className="leading-7">
              {update.fundraiser_title || "Fundraiser"}
            </h2>
            <p className="leading-[22px] text-sm text-gray-600">
              {update.organizer_name || "Unknown Organizer"}
            </p>
          </div>
        </div>
        <div>
          <h6 className="font-semibold">{update.title}</h6>
          <p className="line-clamp-3 text-sm">{update.content}</p>
        </div>
      </div>
    </div>
  );
};

export default FundUpdCard;
