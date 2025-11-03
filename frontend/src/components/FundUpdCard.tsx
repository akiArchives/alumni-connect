import type { Fundraiser } from "../types/fundraiser";
interface UpdCardProp {
  fundraiser: Fundraiser;
}
const FundUpdCard = ({ fundraiser }: UpdCardProp) => {
  return (
    <div className="updates-card w-full">
      <div className="h-[37%] flex-shrink-0">
        <img
          src={fundraiser.image}
          alt={"image of " + fundraiser.title}
          className="object-cover w-full h-full"
        />
      </div>
      <div className="flex-1 flex flex-col p-4 gap-[13px] overflow-y-auto">
        <div>
          <div className="text-start ">
            <h2 className="leading-[28px]">{fundraiser.title}</h2>
            <p className="leading-[22px]">{fundraiser.organizer}</p>
          </div>
        </div>
        <div>
          <h6>{fundraiser.updateTitle}</h6>
          <p>{fundraiser.description}</p>
        </div>
      </div>
    </div>
  );
};

export default FundUpdCard;
