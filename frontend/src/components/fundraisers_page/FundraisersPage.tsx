import React from "react";
import Header from "../Header";
import FundraisersPageContents from "./components/FundraisersPageContents";

const FundraisersPage = () => {
  return (
    <>
      <Header />
      <div className="w-[80%] mx-auto flex flex-col min-h-screen ">
        <FundraisersPageContents />
      </div>
    </>
  );
};

export default FundraisersPage;
