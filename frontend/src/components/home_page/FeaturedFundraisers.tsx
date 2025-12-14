import FeatFundCard from "./FeatFundCard";
import type { Fundraiser } from "../../types/fundraiser";
import { Link } from "react-router-dom";

interface FeaturedProp {
  fundraiser: Fundraiser[];
}
const FeaturedFundraisers = ({ fundraiser }: FeaturedProp) => {
  const slicedFundraisers = (fundraiser || [])
    .filter((fundraiser) => fundraiser.completed === false)
    .slice(0, 3);

  if (slicedFundraisers.length === 0) {
    return (
      <div className="md:max-h-[532px] text-[#656969]">
        <h3>Featured Fundraisers</h3>
        <p className="text-gray-500 text-center py-8">
          No active fundraisers at the moment.
        </p>
      </div>
    );
  }
  return (
    <div className="md:max-h-[550px]">
      <div className="grid grid-cols-2 mb-4">
        <div>
          <h3 className="text-sm text-left font-bold text-[#656969]">FEATURED FUNDRAISERS</h3>
        </div>
        <div>
          <Link to="/fundraisers" className="text-right text-sm font-bold text-[#656969] hover:text-red-900 hover:underline transition-colors block">VIEW ALL</Link>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-[3fr_2fr] md:grid-rows-2 gap-8 md:max-h-[480px]">
        {slicedFundraisers.map((fundraiser, index) => (
          <FeatFundCard
            key={fundraiser.fundraiser_id}
            fundraiser={fundraiser}
            isLarge={index === 0}
          />
        ))}
      </div>
    </div>
  );
};

export default FeaturedFundraisers;
