import FeaturedFundraisers from "./FeaturedFundraisers";
import FundraiserUpdates from "./FundraiserUpdates";
import CompletedFundraisers from "./CompletedFundraisers";
import type { Fundraiser } from "../../types/fundraiser";
import React, { useEffect, useState } from "react";
import { getPublicFundraisers } from "../../services/api";
import "../../pages/style/HomePage.css";
import { checkLogin } from "../../services/auth";

const HomePageContent = () => {
  const [fundraiserData, setFundraisers] = useState<Fundraiser[]>([]);
  const [user, setUser] = useState<{ logged_in_as: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        // Fetch fundraisers and optional login at the same time
        const [fundraisersResponse, userData] = await Promise.all([
          getPublicFundraisers(),
          checkLogin(),
        ]);
  
        // Normalize fundraisers: add `completed` boolean
        const normalizedFundraisers = (fundraisersResponse.fundraisers || []).map(
          (f: Fundraiser) => ({
            ...f,
            completed: f.fundraiser_status === "completed",
          })
        );
  
        setFundraisers(normalizedFundraisers);
        setUser(userData || null);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load data");
      } finally {
        setLoading(false);
      }
    };
  
    loadData();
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
    <div className="flex flex-col mx-auto px-4 gap-y-[31px] py-[41px] md:w-full md:px-[30px]">
      <div>
        <h1 className="text-center text-3xl ">Be Part of the Impact</h1>
        {user ? (
          <p className="text-center text-lg mt-2">
            Welcome back, {user.logged_in_as}! Explore the latest fundraisers
          </p>
        ) : (
          <p className="text-center text-lg mt-2">
            Join us today to start making a difference!
          </p>
        )}  
      </div>
      <div>
        <FeaturedFundraisers fundraiser={fundraiserData} />
      </div>
      <div>
        <FundraiserUpdates />
      </div>
      <div>
        <CompletedFundraisers fundraiser={fundraiserData} />
      </div>
    </div>
  );
};

export default HomePageContent;
