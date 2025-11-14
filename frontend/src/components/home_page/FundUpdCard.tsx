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
  const getImageUrl = () => {
    console.log("Update images:", update.images);
    if (update.images && update.images.length > 0) {
      const imagePath = update.images[0].file_path;
      console.log("Image path:", imagePath);
      // Check if it's a full URL (Cloudinary) or a relative path (local)
      if (imagePath.startsWith("http")) {
        console.log("Using Cloudinary URL:", imagePath);
        return imagePath;
      } else {
        const fullPath = `${
          import.meta.env.VITE_API_URL || ""
        }/api/${imagePath}`;
        console.log("Using local path:", fullPath);
        return fullPath;
      }
    }
    console.log("No images found, using placeholder");
    return "/images/Placeholder.png";
  };

  const mainImage = getImageUrl();

  return (
    <div className="updates-card w-full" onClick={handleCardClick}>
      <div className="h-[37%] shrink-0">
        <img
          src={mainImage}
          alt={`Update: ${update.title}`}
          className="object-cover w-full h-full"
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
