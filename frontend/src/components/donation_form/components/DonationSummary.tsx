import React from "react";
import avatar from "../../../assets/Avatar.svg";
const DonationSummary = () => {
  return (
    <>
      <div className="flex flex-col gap-4">
        <div className="flex flex-row gap-2">
          <div>
            <img src={avatar} alt="" />
          </div>
          <div className="flex-col">
            <div className="font-semibold text-[#800000] text-lg">
              Name of Fundraiser
            </div>
            <div>Name of Organizer/ Affiliation</div>
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex flex-row gap-2 text-base">
            <p className="font-semibold text-[#800000]">Donor Name:</p>
            <p> FN + LN</p>
          </div>
          <div className="flex flex-row gap-2 text-base">
            <p className="font-semibold text-[#800000]">Email Address:</p>
            <p> example@gmail.com</p>
          </div>
          <div className="flex flex-row gap-2 text-base">
            <p className="font-semibold text-[#800000]">Payment Method:</p>
            <p> GCash</p>
          </div>
          <div className="flex flex-row gap-2 text-base">
            <p className="font-semibold text-[#800000]">Hide Name:</p>
            <p> Y/N</p>
          </div>
          <div className="flex flex-row gap-2 text-base">
            <p className="font-semibold text-[#800000]">
              Hide Donation Amount:
            </p>
            <p> Y/N</p>
          </div>
        </div>
      </div>
    </>
  );
};

export default DonationSummary;
