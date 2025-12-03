import React from "react";

const DonorInformation = () => {
  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="flex flex-col">
          <label htmlFor="firstName">First Name</label>
          <input
            type="text"
            id="firstName"
            name="firstName"
            placeholder="First Name"
            className="border rounded p-2 border-[#B3B3B3]"
          />
        </div>
        <div className="flex flex-col">
          <label htmlFor="lastName"> Last Name</label>
          <input
            type="text"
            id="lastName"
            name="lastName"
            placeholder="Last Name"
            className="border rounded p-2 border-[#B3B3B3]"
          />
        </div>
        <div className="flex flex-col">
          <label htmlFor="email">Email</label>
          <input
            type="email"
            id="email"
            name="email"
            placeholder="Email"
            className="border rounded p-2 border-[#B3B3B3]"
          />
        </div>

        <div className="flex flex-col">
          <label htmlFor="organization">Organization</label>
          <input
            type="text"
            id="organization"
            name="organization"
            placeholder="Organization Name (Optional)"
            className="border rounded p-2 border-[#B3B3B3]"
          />
        </div>
      </div>
      <div className="flex flex-col flex-1">
        <label htmlFor="message">Message (Optional)</label>
        <textarea
          id="message"
          name="message"
          placeholder="Message (Optional)"
          className="border rounded p-2 border-[#B3B3B3]"
        />
      </div>
    </>
  );
};

export default DonorInformation;
