import React, { useState } from "react";

const FundraiserForm = () => {
  return (
    <div>
      <div>
        <h1>START A FUNDRAISER</h1>
      </div>
      <div className="flex flex-col">
        <div> steps</div>
        <div>progress bar</div>
        <div className="flex flex-row">
          <div>First Name</div>
          <div>last name</div>
          <div>Organization</div>
        </div>
      </div>
      <div className="flex flex-row">
        <div>ID number</div>x<div>Program</div>
        <div>Year Graduated</div>
      </div>
    </div>
  );
};

export default FundraiserForm;
