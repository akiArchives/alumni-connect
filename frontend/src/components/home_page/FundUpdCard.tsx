import type { Update } from "../../types/update";

interface UpdCardProp {
  update: Update;
}

const FundUpdCard = ({ update }: UpdCardProp) => {
  // Get the first image from the update, or use placeholder
  const mainImage =
    update.images && update.images.length > 0
      ? update.images[0].file_path
      : "/images/Placeholder Alt..png";

  // Format the date
  const formattedDate = new Date(update.created_at).toLocaleDateString(
    "en-US",
    {
      year: "numeric",
      month: "short",
      day: "numeric",
    }
  );

  return (
    <div className="updates-card w-full">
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
            <h2 className="leading-7">{update.title}</h2>
            <p className="leading-[22px] text-sm text-gray-500">
              {formattedDate}
            </p>
          </div>
        </div>
        <div>
          <p className="line-clamp-4">{update.content}</p>
        </div>
      </div>
    </div>
  );
};

export default FundUpdCard;
