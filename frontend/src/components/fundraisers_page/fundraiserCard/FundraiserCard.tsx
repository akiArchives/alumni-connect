import React from "react";
import type { Fundraiser } from "../../../types/fundraiser";
import {
  formatMoney,
  calculateProgress,
  formatDate,
} from "../../../utils/fundraiserUtils";
import "../FundraisersPage.css";
interface CardProps {
  fundraiser: Fundraiser;
  small?: boolean;
}

const FundraiserCard = ({ fundraiser, small }: CardProps) => {
  return (
    <>
      <div className="flex flex-col featured-card gap-2 border border-gray-300 rounded-lg overflow-hidden shadow-md h-full w-full">
        <div className="rounded-t-lg overflow-hidden ">
          <img
            src={fundraiser.image || "/images/Placeholder Alt..png"}
            alt={"image of " + fundraiser.title}
            className="w-full h-full object-cover "
            onError={(e) => {
              e.currentTarget.src = "/images/Placeholder.png";
            }}
          />
        </div>
        <div className="px-4 py-1 flex flex-col gap-1 flex-grow">
          <div className="text-start ">
            <h2 className={`leading-[28px] ${small ? "h2-small" : ""}`}>
              {fundraiser.title}
            </h2>
            <p className={`leading-[22px] ${small ? "p-small" : ""}`}>
              {fundraiser.organizer_name}
            </p>
          </div>

          <div className="grid grid-cols-2">
            <div>
              <h6 className={`text-left ${small ? "h6-small" : ""}`}>
                {fundraiser.money_raised} raised
              </h6>
            </div>
            <div>
              <h6
                className={`text-right text-[#7C7C7C] ${
                  small ? "h6-small" : ""
                }`}
              >
                {fundraiser.goal_money
                  ? `${formatMoney(fundraiser.goal_money)} goal`
                  : `ends in ${formatDate(fundraiser.goal_date)}`}
              </h6>
            </div>
          </div>
        </div>
        <div className="mt-auto">
          <div className="w-full bg-[#D37F7F] overflow-hidden rounded-b-lg h-3">
            <div
              className={"bg-[#800000] h-3 rounded-bl-lg"}
              style={{ width: `${calculateProgress(fundraiser)}%` }}
            />
          </div>
        </div>
      </div>
    </>
  );
};

export default FundraiserCard;
