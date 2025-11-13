import React from "react";
import type { StepProps } from "../../types/formData";

const FirstStep: React.FC<StepProps> = ({ formData, errors, onChange }) => {
  return (
    <div className="flex flex-col ">
      <h2 className="text-2xl font-bold mb-6">Organizer Information</h2>

      {/* Name Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="flex p-[7px] flex-col">
          <label htmlFor="firstName" className="mb-2 text-base">
            First Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="firstName"
            name="firstName"
            value={formData.firstName}
            onChange={onChange}
            placeholder="First Name"
            className={`border rounded p-2 ${
              errors.firstName ? "border-red-500" : "border-gray-300"
            }`}
          />
          {errors.firstName && (
            <span className="text-red-500 text-sm mt-1">
              {errors.firstName}
            </span>
          )}
        </div>

        <div className="flex p-[7px] flex-col">
          <label htmlFor="lastName" className="mb-2 text-base">
            Last Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="lastName"
            name="lastName"
            value={formData.lastName}
            onChange={onChange}
            placeholder="Last Name"
            className={`border rounded p-2 ${
              errors.lastName ? "border-red-500" : "border-gray-300"
            }`}
          />
          {errors.lastName && (
            <span className="text-red-500 text-sm mt-1">{errors.lastName}</span>
          )}
        </div>

        <div className="flex p-[7px] flex-col">
          <label htmlFor="organization" className="mb-2 text-base">
            Organization{" "}
            <span className="text-gray-400 text-sm">(Optional)</span>
          </label>
          <input
            type="text"
            id="organization"
            name="organization"
            value={formData.organization}
            onChange={onChange}
            placeholder="Optional"
            className="border border-gray-300 rounded p-2"
          />
        </div>
      </div>

      {/* Academic Info Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="flex p-[7px] flex-col">
          <label htmlFor="idNumber" className="mb-2 font-medium">
            ID Number <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="idNumber"
            name="idNumber"
            value={formData.idNumber}
            onChange={onChange}
            placeholder="YYYY-NNNN"
            className={`border rounded p-2 ${
              errors.idNumber ? "border-red-500" : "border-gray-300"
            }`}
          />
          {errors.idNumber && (
            <span className="text-red-500 text-sm mt-1">{errors.idNumber}</span>
          )}
        </div>

        <div className="flex p-[7px] flex-col">
          <label htmlFor="program" className="mb-2 font-medium">
            Program <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="program"
            name="program"
            value={formData.program}
            onChange={onChange}
            placeholder="Program"
            className={`border rounded p-2 ${
              errors.program ? "border-red-500" : "border-gray-300"
            }`}
          />
          {errors.program && (
            <span className="text-red-500 text-sm mt-1">{errors.program}</span>
          )}
        </div>

        <div className="flex p-[7px] flex-col">
          <label htmlFor="yearGraduated" className="mb-2 font-medium">
            Year Graduated <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="yearGraduated"
            name="yearGraduated"
            value={formData.yearGraduated}
            onChange={onChange}
            placeholder="YYYY"
            className={`border rounded p-2 ${
              errors.yearGraduated ? "border-red-500" : "border-gray-300"
            }`}
          />
          {errors.yearGraduated && (
            <span className="text-red-500 text-sm mt-1">
              {errors.yearGraduated}
            </span>
          )}
        </div>
      </div>

      {/* Contact Info Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="flex p-[7px] flex-col">
          <label htmlFor="email" className="mb-2 font-medium">
            Email <span className="text-red-500">*</span>
          </label>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={onChange}
            placeholder="johndoe@gmail.com"
            className={`border rounded p-2 ${
              errors.email ? "border-red-500" : "border-gray-300"
            }`}
          />
          {errors.email && (
            <span className="text-red-500 text-sm mt-1">{errors.email}</span>
          )}
        </div>

        <div className="flex p-[7px] flex-col">
          <label htmlFor="contactNo" className="mb-2 font-medium">
            Contact No. <span className="text-red-500">*</span>
          </label>
          <input
            type="tel"
            id="contactNo"
            name="contactNo"
            value={formData.contactNo}
            onChange={onChange}
            placeholder="+639XXXXXXXXX"
            className={`border rounded p-2 ${
              errors.contactNo ? "border-red-500" : "border-gray-300"
            }`}
          />
          {errors.contactNo && (
            <span className="text-red-500 text-sm mt-1">
              {errors.contactNo}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default FirstStep;
