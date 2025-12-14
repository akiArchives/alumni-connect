import React from "react";
import DonationForm from "../components/donation_form/DonationForm";
import Header from "../components/Header";
import { useAuth } from "../Auth/auth_lib/context/auth_context";
import { useParams } from "react-router";

const DonationFormPage = () => {
  const { user } = useAuth();
  const { id } = useParams<{ id: string }>();

  if (!id) {
    return (
      <>
        <Header user={user} />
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
      <Header user={user} />
      <div className="w-full min-h-screen px-[30px] py-[15px]">
        <DonationForm fundraiserId={id} />
      </div>
    </>
  );
};

export default DonationFormPage;
