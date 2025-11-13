import React from "react";
import Header from "../components/Header";
import FundraiserForm from "../components/fundraiser_form/FundraiserForm";
import { useAuth } from "../Auth/auth_lib/context/auth_context";
const FormPage = () => {
  const { user } = useAuth();
  return (
    <>
      <Header user={user} />
      <div className="w-full min-h-screen px-[30px] py-[15px]">
        <FundraiserForm />
      </div>
    </>
  );
};

export default FormPage;
