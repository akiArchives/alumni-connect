import type { Fundraiser } from "../../types/fundraiser.ts";
import { formatMoney } from "../../utils/fundraiserUtils.ts";
import { useNavigate } from "react-router-dom";
interface CardProp {
  fundraiser: Fundraiser;
  reversed: boolean;
}
const CompleteFundCard = ({ fundraiser, reversed }: CardProp) => {
  const navigate = useNavigate();

  const handleCardClick = () => {
    // Navigate to fundraiser details page with the fundraiser ID
    navigate(`/fundraiser/${fundraiser.fundraiser_id}`);
  };

  return (
    <div
      className={`completed-card flex flex-col ${
        reversed ? "lg:flex-row-reverse" : "lg:flex-row"
      } gap-4 md:gap-[57px] p-4`}
    >
      <div className="aspect-4/3 md:aspect-video w-full lg:w-[500px]">
        <img
          src={fundraiser.image || "/images/Placeholder Alt..png"}
          alt={"image of " + fundraiser.title}
          className="object-cover w-full h-full"
          onError={(e) => {
            e.currentTarget.src = "/images/Placeholder Alt..png";
          }}
        />
      </div>
      <div
        className={`flex flex-1 flex-col gap-[42px] min-w-0 ${
          reversed
            ? "lg:items-end lg:text-right"
            : "lg:items-start lg:text-left"
        } p-[9px]`}
      >
        <div className="flex flex-col gap-2.5 w-full overflow-hidden">
          <h2 className="wrap-break-word ">{fundraiser.title}</h2>
          <h3 className="wrap-break-word">
            Raised a total of {formatMoney(fundraiser.money_raised)}
          </h3>
          <p className="wrap-break-word">{fundraiser.description}</p>
        </div>

        <button
          className="flex-nowrap button mt-auto self-center md:self-auto "
          onClick={handleCardClick}
        >
          View Updates
        </button>
      </div>
    </div>
  );
};

export default CompleteFundCard;
