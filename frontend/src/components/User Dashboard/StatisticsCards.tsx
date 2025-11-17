import React from "react";

interface StatisticsCardsProps {
  totalFundraisers: number;
  totalRaised: number;
  activeCampaigns: number;
  completedCampaigns: number;
}

const StatisticsCards: React.FC<StatisticsCardsProps> = ({
  totalFundraisers,
  totalRaised,
  activeCampaigns,
  completedCampaigns,
}) => {
  return (
    <div className="w-[1511px] mx-auto mb-8 flex gap-[15px]">
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex-1">
        <h3 className="text-gray-600 text-sm">Total Fundraisers Started</h3>
        <p className="text-2xl font-semibold text-gray-900 mt-2">
          {totalFundraisers}
        </p>
      </div>
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex-1">
        <h3 className="text-gray-600 text-sm">Total Amount Raised</h3>
        <p className="text-2xl font-semibold text-gray-900 mt-2">
          PHP {totalRaised.toLocaleString()}
        </p>
      </div>
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex-1">
        <h3 className="text-gray-600 text-sm">Active Campaigns</h3>
        <p className="text-2xl font-semibold text-gray-900 mt-2">
          {activeCampaigns}
        </p>
      </div>
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex-1">
        <h3 className="text-gray-600 text-sm">Completed Campaigns</h3>
        <p className="text-2xl font-semibold text-gray-900 mt-2">
          {completedCampaigns}
        </p>
      </div>
    </div>
  );
};

export default StatisticsCards;
