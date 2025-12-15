import DonationForm from "../components/donation_form/DonationForm";
import Header from "../components/Header";
import { useParams } from "react-router";

const DonationFormPage = () => {
  const { id } = useParams<{ id: string }>();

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

  return (
    <>
      <Header />
      <div className="w-full min-h-screen px-[30px] py-[15px]">
        <DonationForm fundraiserId={id} />
      </div>
    </>
  );
};

export default DonationFormPage;
