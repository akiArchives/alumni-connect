import React from "react";
import Header from "../Header";
import FundraisersPageContents from "./components/FundraisersPageContents";

const FundraisersPage = () => {
  return (
    <>
      <div className="w-screen min-h-screen flex flex-col items-center gap-[10px]">
        <Header />
        <div className="w-[80%] mx-auto flex flex-col min-h-screen ">
          <FundraisersPageContents />
        </div>
      </div>
    </>
  );
};

export default FundraisersPage;
