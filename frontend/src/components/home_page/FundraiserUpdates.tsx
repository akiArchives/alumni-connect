import FundUpdCard from "./FundUpdCard";
import type { Fundraiser } from "../../types/fundraiser";

interface UpdatesListProps {
  fundraiser: Fundraiser[];
}
const FundraiserUpdates = ({ fundraiser }: UpdatesListProps) => {
  const slicedFundraisers = fundraiser
    .filter((fundraiser) => fundraiser.completed === false)
    .slice(0, 3);

  return (
    <div>
      <h3 className="text-left">Fundraiser Updates</h3>
      <div className="flex flex-col md:flex-row  md:max-h-[407.5px] gap-[36px] justify-items-center ">
        {slicedFundraisers.map((fundraiser) => (
          <FundUpdCard key={fundraiser.fundraiser_id} fundraiser={fundraiser} />
        ))}
      </div>
    </div>
  );
};

export default FundraiserUpdates;
