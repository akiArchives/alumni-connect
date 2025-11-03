import React from "react";
import FeaturedFundraisers from "../components/FeaturedFundraisers";
import FundraiserUpdates from "../components/FundraiserUpdates";
import Header from "../components/Header";
import CompletedFundraisers from "../components/CompletedFundraisers";
import type { Fundraiser } from "../types/fundraiser";
import fundraisers from "../data.json";

const HomePage = () => {
  const fundraiserData: Fundraiser[] = fundraisers;
  return (
    <div className="">
      <Header />
      <div className="flex flex-col mx-auto px-4 gap-y-[31px] py-[41px] md:w-[81%] md:px-[48px]">
        <div>
          <h1 className="text-center">Be Part of the Impact</h1>
        </div>
        <div>
          <FeaturedFundraisers fundraiser={fundraiserData} />
        </div>
        <div>
          <FundraiserUpdates fundraiser={fundraiserData} />
        </div>
        <div>
          <CompletedFundraisers fundraiser={fundraiserData} />
        </div>
      </div>
    </div>
  );
};

export default HomePage;
