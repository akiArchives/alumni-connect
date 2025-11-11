import FeaturedFundraisers from "./FeaturedFundraisers";
import FundraiserUpdates from "./FundraiserUpdates";
import CompletedFundraisers from "./CompletedFundraisers";
import type { Fundraiser } from "../../types/fundraiser";
import React, { useEffect, useState } from "react";
import { getFundraisers } from "../../services/api";
import "../../pages/style/HomePage.css";

const HomePageContent = () => {
  const [fundraiserData, setFundraisers] = useState<Fundraiser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    const loadFundraisers = async () => {
      try {
        const data = await getFundraisers();
        setFundraisers(data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load fundraisers"
        );
      } finally {
        setLoading(false);
      }
    };

    loadFundraisers();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading fundraisers...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl text-red-600">Error: {error}</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col mx-auto px-4 gap-y-[31px] py-[41px] md:w-[81%] md:px-[48px]">
      <div>
        <h1 className="text-center text-3xl ">Be Part of the Impact</h1>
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
  );
};

export default HomePageContent;
