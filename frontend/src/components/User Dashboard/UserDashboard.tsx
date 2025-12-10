import React, { useEffect, useState } from "react";
import Navbar from "../Header";
import type { FundraiserUI } from "./types";
import { mapApiFundraiserToUI } from "./types";
import { getMyFundraisers, deleteFundraiser } from "../../services/api";
import { useAuth } from "../../Auth/auth_lib/context/auth_context";
import StatisticsCards from "./StatisticsCards";
import FundraiserTable from "./FundraiserTable";
import FundraiserDetail from "./FundraiserDetail";
import { useToast } from "../../utils/toast_context";

const UserDashboard: React.FC = () => {
  const { user } = useAuth();
  const [fundraisers, setFundraisers] = useState<FundraiserUI[]>([]);
  const [selectedFundraiser, setSelectedFundraiser] =
    useState<FundraiserUI | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const { showToast} = useToast()

  // Fetch fundraisers on mount
  useEffect(() => {
    const fetchFundraisers = async () => {
      try {
        const apiFundraisers = await getMyFundraisers();
        const mapped = apiFundraisers.map(mapApiFundraiserToUI);
        setFundraisers(mapped);
      } catch (err) {
        console.error("Failed to fetch fundraisers:", err);
      }
    };
    fetchFundraisers();
  }, []);

  // Calculate statistics
  const totalFundraisers = fundraisers.length;
  const activeCampaigns = fundraisers.filter(
    (f) => f.status === "Active"
  ).length;
  const completedCampaigns = fundraisers.filter(
    (f) => f.status === "Completed"
  ).length;
  const totalRaised = fundraisers.reduce(
    (sum, f) => sum + (f.moneyRaised || 0),
    0
  );

  // Event handlers
  const handleView = (f: FundraiserUI) => {
    setSelectedFundraiser(f);
    setIsEditMode(false);
  };

  const handleEdit = (f: FundraiserUI) => {
    setSelectedFundraiser(f);
    setIsEditMode(true);
  };

  const handleDelete = async (f: FundraiserUI) => {
    if (!window.confirm(`Are you sure you want to delete "${f.title}"?`))
      return;
    try {
      await deleteFundraiser(f.id);
      setFundraisers((prev) => prev.filter((item) => item.id !== f.id));
      if (selectedFundraiser?.id === f.id) setSelectedFundraiser(null);
      showToast("success","Fundraiser deleted successfully!");
    } catch (err) {
      console.error("Failed to delete fundraiser:", err);
      showToast("danger","Failed to delete fundraiser");
    }
  };

  const handleSave = async (updatedFundraiser: FundraiserUI) => {
    // Update the fundraisers list
    setFundraisers((prev) =>
      prev.map((f) => (f.id === updatedFundraiser.id ? updatedFundraiser : f))
    );
    setSelectedFundraiser(updatedFundraiser);
    setIsEditMode(false);
  };

  const handleClose = () => {
    setSelectedFundraiser(null);
    setIsEditMode(false);
  };

  return (
    <div className="[all:unset] min-h-screen flex flex-col bg-gray-100">
      <Navbar user={user} />
      <main className="px-10 py-8 overflow-y-auto">
        {/* Heading */}
        <div className="w-[1511px] mx-auto mb-6">
          <h1 className="text-2xl font-bold text-[#8B0000]">Dashboard</h1>
        </div>

        {/* Statistics Cards */}
        <StatisticsCards
          totalFundraisers={totalFundraisers}
          totalRaised={totalRaised}
          activeCampaigns={activeCampaigns}
          completedCampaigns={completedCampaigns}
        />

        {/* Fundraisers Table */}
        <div className="w-[1511px] mx-auto">
          <FundraiserTable
            fundraisers={fundraisers}
            selectedFundraiser={null}
            onView={handleView}
            onEdit={handleEdit}
          />

          {/* Fundraiser Detail View */}
          {selectedFundraiser && (
            <div className="mt-10">
              <FundraiserDetail
                fundraiser={selectedFundraiser}
                isEditMode={isEditMode}
                onClose={handleClose}
                onSave={handleSave}
                onDelete={handleDelete}
                onCancel={handleClose}
              />
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default UserDashboard;
