import { useEffect, useState } from "react";
import FundraiserCard from "../fundraiserCard/FundraiserCard";
import type { Fundraiser } from "../../../types/fundraiser";
import { getPublicFundraisers } from "../../../services/api";
import "../FundraisersPage.css";
import LargeCard from "./LargeCard";
import ScrollSection from "./ScrollSection";
import PaginationSection from "./PaginationSection";

const FundraisersPageContents = () => {
  const [fundraiserData, setFundraisers] = useState<Fundraiser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [isPageTransitioning, setIsPageTransitioning] = useState(false);
  const itemsPerPage = 9;
  const totalPages = Math.ceil(fundraiserData.length / itemsPerPage);
  const currentFundraisers = fundraiserData.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handlePageChange = (page: number) => {
    setIsPageTransitioning(true);

    // Small delay for animation
    setTimeout(() => {
      setCurrentPage(page);
      setIsPageTransitioning(false);
    }, 300);
  };

  useEffect(() => {
    const loadFundraisers = async () => {
      try {
        const data = await getPublicFundraisers();

        // Normalize 'completed' field so it’s always a boolean
        const normalizedData = (data.fundraisers || []).map(
          (f: Fundraiser) => ({
            ...f,
            completed: f.fundraiser_status === "completed",
          })
        );

        setFundraisers(normalizedData);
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
      <div className="min-h-screen flex items-center justify-center font-sans">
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

  // Check if database is empty
  if (fundraiserData.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center font-sans">
        <div className="text-center px-4">
          <h2 className="text-2xl font-bold mb-4">No Fundraisers Yet</h2>
          <p className="text-gray-600">
            There are currently no fundraisers available. Check back later!
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col mx-auto px-4 gap-y-[31px] py-[41px] md:w-full md:px-[30px]">
      <div className="w-full">
        <h1 className="px-4 text-3xl font-bold text-center mb-4">Alumni Fundraisers</h1>
        <p className="text-lg text-gray-700 max-w-3xl mx-auto">
          Help others by donating to their fundraiser, or start one for a cause you care about.
        </p>
      </div>
      <div className="w-full flex flex-col gap-1rem">
        {/* Only show featured section if there's at least one fundraiser */}
        {fundraiserData.length > 0 && (
          <div className="w-full">
            <LargeCard>
              <FundraiserCard fundraiser={fundraiserData[0]} />
            </LargeCard>
          </div>
        )}
        {/* Only show scroll section if there are more than 1 fundraiser */}
        {fundraiserData.length > 1 && (
          <div className="flex w-full p-2.5 flex-row gap-1">
            {fundraiserData.slice(1, 4).map((fundraiser) => (
              <ScrollSection key={fundraiser.fundraiser_id}>
                <FundraiserCard fundraiser={fundraiser} />
              </ScrollSection>
            ))}
          </div>
        )}
      </div>
      <hr className="border-t"></hr>
      <div
        className={`grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-[15px] p-4 min-h-[400px] auto-rows-max transition-opacity duration-300 ${
          isPageTransitioning ? "opacity-0" : "opacity-100"
        }`}
      >
        {currentFundraisers.map((fundraiser) => (
          <FundraiserCard
            key={fundraiser.fundraiser_id}
            fundraiser={fundraiser}
            small={true}
          />
        ))}
      </div>
      <PaginationSection
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={handlePageChange}
      />
    </div>
  );
};

export default FundraisersPageContents;
