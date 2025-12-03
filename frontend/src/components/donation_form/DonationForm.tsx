import React from "react";
import Card from "./components/Card";
import DonorInformation from "./components/DonorInformation";

const DonationForm = () => {
  return (
    <div className="flex flex-col w-full md:w-[70%] mx-auto">
      <div>
        <h1 className="text-2xl text-center font-bold m-4">DONATION FORM</h1>
        <Card>
          <DonorInformation />
        </Card>
      </div>
    </div>
  );
};

export default DonationForm;
