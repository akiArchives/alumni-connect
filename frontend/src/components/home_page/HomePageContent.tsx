import FeaturedFundraisers from "./FeaturedFundraisers";
import FundraiserUpdates from "./FundraiserUpdates";
import CompletedFundraisers from "./CompletedFundraisers";
import HomeHeroSection from "./HomeHeroSection";
import QuickTutorial from "./QuickTutorial";
import AboutSection from "./AboutSection";
import type { Fundraiser } from "../../types/fundraiser";
import { useEffect, useState } from "react";
import { getPublicFundraisers } from "../../services/api";
import "../../pages/style/HomePage.css";
import { checkLogin } from "../../services/auth";

const SkeletonCard = () => (
  <div className="border border-gray-200 shadow rounded-lg p-4 w-full mx-auto">
    <div className="animate-pulse flex flex-col space-y-4">
      <div className="rounded bg-gray-300 h-40 w-full"></div>
      <div className="flex-1 space-y-3 py-1">
        <div className="h-4 bg-gray-300 rounded"></div>
        <div className="space-y-2">
          <div className="grid grid-cols-3 gap-4">
            <div className="h-3 bg-gray-300 rounded col-span-2"></div>
          </div>
          <div className="h-3 bg-gray-300 rounded"></div>
        </div>
      </div>
    </div>
  </div>
);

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
        const normalizedFundraisers = (
          fundraisersResponse.fundraisers || []
        ).map((f: Fundraiser) => ({
          ...f,
          completed: f.fundraiser_status === "completed",
        }));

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
      <div className="flex flex-col mx-auto px-4 gap-y-[31px] pt-30 md:w-full md:px-[30px]">
        <h1 className="text-center text-3xl font-bold ">Be Part of the Impact</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 3 }).map((_, index) => (
            <SkeletonCard key={index} />
          ))}
        </div>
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
    <>
      <HomeHeroSection />
      <AboutSection />
      <QuickTutorial />
      
      <div className="flex flex-col mx-auto px-4 gap-y-[31px] py-[41px] md:w-full md:px-[30px]">
      <div className="mb-4">
        <h1 className="text-center text-3xl font-bold text-[#9e2a2b]">
          Be Part of the Impact
        </h1>
        {user ? (
          <p className="text-center text-lg mt-2 text-gray-700">
            Welcome back, {user.logged_in_as}! Explore the latest fundraisers
          </p>
        ) : (
          <p className="text-center text-lg mt-2">
            Join us today to start making a difference!
          </p>
        )}
      </div>
      <div id="featured-fundraisers" className="scroll-mt-28">
        <FeaturedFundraisers fundraiser={fundraiserData} />
      </div>
      <div>
        <FundraiserUpdates />
      </div>
      <div>
        <CompletedFundraisers fundraiser={fundraiserData} />
      </div>
      </div>
    </>
  );
};

export default HomePageContent;
