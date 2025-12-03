import React from "react";
import Card from "./components/Card";
import DonorInformation from "./components/DonorInformation";
import DonationSummary from "./components/DonationSummary";

const DonationForm = () => {
  return (
    <div className="flex flex-col w-full md:w-[55%] mx-auto">
      <div>
        <h1 className="text-2xl text-center font-bold m-4">DONATION FORM</h1>
        <Card>
          <DonationSummary />
        </Card>
      </div>
    </div>
  );
};

export default DonationForm;
