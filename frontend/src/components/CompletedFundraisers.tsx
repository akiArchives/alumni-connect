import CompleteFundCard from "./CompleteFundCard";
import type { Fundraiser } from "../types/fundraiser";

interface CompletedProp {
  fundraiser: Fundraiser[];
}
const CompletedFundraisers = ({ fundraiser }: CompletedProp) => {
  const filteredFundraisers = fundraiser
    .filter((fundraiser) => fundraiser.completed === true)
    .slice(0, 2);
  return (
    <div className="flex flex-col gap-[36px] ">
      <h3>CompletedFundraisers</h3>
      {filteredFundraisers.map((fundraiser, index) => (
        <CompleteFundCard
          key={fundraiser.title}
          fundraiser={fundraiser}
          reversed={index % 2 !== 0}
        />
      ))}
    </div>
  );
};

export default CompletedFundraisers;
