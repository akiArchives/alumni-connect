import type { Fundraiser } from "../types/fundraiser";
interface Props {
  fundraiser: Fundraiser;
  isLarge: boolean;
}
const FeatFundCard = ({ fundraiser, isLarge }: Props) => {
  return (
    <div
      className={
        "flex flex-col bg-white rounded-lg shadow-lg overflow-hidden border-[1px] border-[#AAAAAA] g-[11px]md:scale-100  " +
        (isLarge ? "md:row-span-2" : "")
      }
    >
      <div
        className={
          "w-full bg-gray-200 flex-shrink-0 " +
          (isLarge ? "md:h-[70%]" : "md:h-[43%]")
        }
      >
        <img
          src={fundraiser.image}
          alt={"image of " + fundraiser.title}
          className="w-full h-full object-cover "
        />
      </div>
      <div className=" flex flex-col px-[44px] py-[10px] gap-y-[13px]">
        <div className="text-start ">
          <h2 className="leading-[28px]">{fundraiser.title}</h2>
          <p className="leading-[22px]">{fundraiser.organizer}</p>
        </div>

        <div className="grid grid-cols-2">
          <div>
            <h6 className="text-left">{fundraiser.raised} raised</h6>
          </div>
          <div>
            <h6 className="text-right text-[#7C7C7C]">
              goal of {fundraiser.goal}
            </h6>
          </div>
        </div>
      </div>
      <div className="mt-auto">
        <div className="w-full bg-[#D37F7F] overflow-hidden rounded-b-lg h-3">
          <div
            className={"bg-[#800000] h-3 rounded-bl-lg"}
            style={{ width: `${(fundraiser.raised / fundraiser.goal) * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
};

export default FeatFundCard;
