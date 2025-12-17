import CompleteFundCard from "./CompleteFundCard";
import type { Fundraiser } from "../../types/fundraiser";

interface CompletedProp {
  fundraiser: Fundraiser[];
}
const CompletedFundraisers = ({ fundraiser }: CompletedProp) => {
  console.log("CompletedFundraisers received:", fundraiser); // DEBUG
  console.log("Total fundraisers:", fundraiser.length); // DEBUG

  const filteredFundraisers = fundraiser
    .filter((fundraiser) => fundraiser.fundraiser_status === "completed")
    .slice(0, 2);

  console.log("Filtered completed:", filteredFundraisers); // DEBUG
  console.log(" Filtered count:", filteredFundraisers.length); // DEBUG

  if (filteredFundraisers.length === 0) {
    return (
      <div className="flex flex-col">
        <h3 className="text-left">Completed Fundraisers</h3>
        <p className="text-gray-500 text-center py-8">
          No completed fundraisers at the moment.
        </p>
      </div>
    );
  }
  return (
    <div className="flex flex-col">
      <h3 className="text-left">Completed Fundraisers</h3>
      {filteredFundraisers.map((fundraiser, index) => (
        <CompleteFundCard
          key={fundraiser.fundraiser_id}
          fundraiser={fundraiser}
          reversed={index % 2 !== 0}
        />
      ))}
    </div>
  );
};

export default CompletedFundraisers;
