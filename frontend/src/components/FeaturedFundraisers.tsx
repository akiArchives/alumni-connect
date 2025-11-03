import FeatFundCard from "./FeatFundCard";
import type { Fundraiser } from "../types/fundraiser";

interface FeaturedProp {
  fundraiser: Fundraiser[];
}
const FeaturedFundraisers = ({ fundraiser }: FeaturedProp) => {
  const slicedFundraisers = fundraiser
    .filter((fundraiser) => fundraiser.completed === false)
    .slice(0, 3);

  return (
    <div className="md:max-h-[532px]">
      <h3>Featured Fundraisers</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 md:grid-rows-2 gap-8 md:max-h-[480px]">
        {slicedFundraisers.map((fundraiser, index) => (
          <FeatFundCard
            key={fundraiser.title}
            fundraiser={fundraiser}
            isLarge={index === 0}
          />
        ))}
      </div>
    </div>
  );
};

export default FeaturedFundraisers;
