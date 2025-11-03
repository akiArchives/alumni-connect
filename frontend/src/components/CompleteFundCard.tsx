import type { Fundraiser } from "../types/fundraiser.ts";

interface CardProp {
  fundraiser: Fundraiser;
  reversed: boolean;
}
const CompleteFundCard = ({ fundraiser, reversed }: CardProp) => {
  return (
    <div
      className={`completed-card flex flex-col ${
        reversed ? "lg:flex-row-reverse" : "lg:flex-row"
      } gap-4 md:gap-[57px] p-4`}
    >
      <div className="aspect-[16/6] md:aspect-[16/9] flex-shrink-0 w-full md:w-[400px] lg:w-[500px]">
        <img
          src={fundraiser.image}
          alt={"image of " + fundraiser.title}
          className="object-cover w-full h-full"
        />
      </div>
      <div
        className={`flex flex-1 flex-col gap-[42px] min-w-0 ${
          reversed ? "lg:items-end lg:text-right" : ""
        } p-[9px]`}
      >
        <div className="flex flex-col gap-[18px]">
          <h1>{fundraiser.title}</h1>
          <h3>Raised a total of {fundraiser.goal}</h3>
          <p>{fundraiser.description}</p>
        </div>

        <button>View Updates</button>
      </div>
    </div>
  );
};

export default CompleteFundCard;
