import DonationForm from "../components/donation_form/DonationForm";
import Header from "../components/Header";
import { useParams } from "react-router";
import { useState, useEffect } from "react";
import { getFundraiser } from "../services/api";

const DonationFormPage = () => {
  const { id } = useParams<{ id: string }>();
  const [fundraiserName, setFundraiserName] = useState<string>("");
  const [organizerName, setOrganizerName] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchFundraiser = async () => {
      if (!id) return;

      try {
        const data = await getFundraiser(id);
        setFundraiserName(data.title || "");
        setOrganizerName(data.organizer_name || "");
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load fundraiser"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchFundraiser();
  }, [id]);

  if (!id) {
    return (
      <>
        <Header />
        <div className="w-full min-h-screen px-[30px] py-[15px]">
          <div className="text-center text-red-500">
            Error: Fundraiser ID is missing
          </div>
        </div>
      </>
    );
  }

  if (loading) {
    return (
      <>
        <Header />
        <div className="w-full min-h-screen px-[30px] py-[15px]">
          <div className="text-center">Loading...</div>
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <Header />
        <div className="w-full min-h-screen px-[30px] py-[15px]">
          <div className="text-center text-red-500">Error: {error}</div>
        </div>
      </>
    );
  }

  return (
    <>
      <Header />
      <div className="w-full min-h-screen px-[30px] py-[15px]">
        <DonationForm
          fundraiserId={id}
          fundraiserName={fundraiserName}
          organizerName={organizerName}
        />
      </div>
    </>
  );
};

export default DonationFormPage;
