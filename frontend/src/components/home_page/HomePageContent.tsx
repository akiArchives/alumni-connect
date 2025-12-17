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

        console.log("API Response:", fundraisersResponse); // DEBUG
        console.log("Normalized Fundraisers:", normalizedFundraisers); // DEBUG
        console.log(
          "Completed fundraisers:",
          normalizedFundraisers.filter(
            (f: Fundraiser) => f.fundraiser_status === "completed"
          )
        ); // DEBUG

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
      <div className="w-full animate-pulse pt-30">
        {/* Hero Section Skeleton */}
        <div className="bg-white px-4 py-15 flex justify-center">
          <div className="max-w-7xl w-full grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div className="space-y-6 pt-10">
              <div className="h-20 bg-gray-200 rounded w-3/4"></div>
              <div className="h-6 bg-gray-200 rounded w-1/2"></div>
              <div className="flex gap-4 pt-4 pb-10">
                <div className="h-12 w-32 bg-gray-200 rounded-full"></div>
                <div className="h-12 w-32 bg-gray-200 rounded-full"></div>
                <div className="h-12 w-32 bg-gray-200 rounded-full"></div>
              </div>
            </div>
          </div>
        </div>

        {/* About Section Skeleton */}
        <div className="bg-white py-8 w-full">
          <div className="max-w-6xl mx-auto px-4 flex flex-col items-center space-y-4">
            <div className="h-8 bg-gray-300 rounded w-64"></div>
            <div className="h-4 bg-gray-300 rounded w-full max-w-2xl"></div>
            <div className="flex flex-col sm:flex-row gap-4 w-full mt-6">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-32 bg-gray-200 rounded-lg w-full sm:w-1/3"
                ></div>
              ))}
            </div>
          </div>
        </div>

        {/* Quick Tutorial Skeleton */}
        <div className="bg-white py-8 w-full">
          <div className="max-w-7xl mx-auto px-4 flex flex-col items-center space-y-4">
            <div className="h-8 bg-white/30 rounded w-48"></div>
            <div className="h-4 bg-white/30 rounded w-64"></div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 w-full mt-8">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-48 bg-amber-100/50 rounded-lg"></div>
              ))}
            </div>
          </div>
        </div>

        {/* Fundraisers Section Skeleton */}
        <div className="flex flex-col mx-auto px-4 gap-y-[31px] py-[41px] md:w-full md:px-[30px]">
          <div className="flex flex-col items-center space-y-2 mb-4">
            <div className="h-8 bg-gray-200 rounded w-64"></div>
            <div className="h-6 bg-gray-200 rounded w-96"></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 3 }).map((_, index) => (
              <SkeletonCard key={index} />
            ))}
          </div>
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
