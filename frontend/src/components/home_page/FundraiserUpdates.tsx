import { useEffect, useState } from "react";
import FundUpdCard from "./FundUpdCard";
import type { Update } from "../../types/update";
import { getAllUpdates } from "../../services/api";

const FundraiserUpdates = () => {
  const [updates, setUpdates] = useState<Update[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadUpdates = async () => {
      try {
        const data = await getAllUpdates();
        // Get the 3 most recent updates
        setUpdates(data.slice(0, 3));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load updates");
      } finally {
        setLoading(false);
      }
    };

    loadUpdates();
  }, []);

  if (loading) {
    return (
      <div>
        <h3 className="text-sm text-left font-bold text-[#656969] mb-4">FUNDRAISER UPDATES</h3>
        <div className="flex items-center justify-center py-8">
          <p className="text-gray-500">Loading updates...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <h3 className="text-sm text-left font-bold text-[#656969] mb-4">FUNDRAISER UPDATES</h3>
        <div className="flex items-center justify-center py-8">
          <p className="text-red-500">Error: {error}</p>
        </div>
      </div>
    );
  }

  if (updates.length === 0) {
    return (
      <div>
        <h3 className="text-sm text-left font-bold text-[#656969] mb-4">FUNDRAISER UPDATES</h3>
        <div className="flex items-center justify-center py-8">
          <p className="text-gray-500">No updates available at the moment.</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h3 className="text-sm text-left font-bold text-[#656969] mb-4">FUNDRAISER UPDATES</h3>
      <div className="flex flex-col md:flex-row md:max-h-[407.5px] gap-[36px] justify-items-center">
        {updates.map((update) => (
          <FundUpdCard key={update.update_id} update={update} />
        ))}
      </div>
    </div>
  );
};

export default FundraiserUpdates;
