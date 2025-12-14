import React from "react";
import type { StepProps } from "../../types/formData";

const SecondStep: React.FC<StepProps> = ({ formData, errors, onChange }) => {
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold mb-6">Fundraiser Details</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Fundraiser Title */}
        <div className="flex flex-col">
          <label htmlFor="fundraiserTitle" className="mb-2 font-medium">
            Fundraiser Title <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="fundraiserTitle"
            name="fundraiserTitle"
            value={formData.fundraiserTitle}
            onChange={onChange}
            placeholder="Enter fundraiser title"
            className={`border rounded p-2 ${
              errors.fundraiserTitle ? "border-red-500" : "border-gray-300"
            }`}
          />
          {errors.fundraiserTitle && (
            <span className="text-red-500 text-sm mt-1">
              {errors.fundraiserTitle}
            </span>
          )}
        </div>
        {/* Fundraiser Type */}
        <div className="flex flex-col">
          <div className="flex mb-2 gap-4">
            <label className="flex items-center cursor-pointer">
              <input
                type="radio"
                name="fundraiserType"
                value="goal"
                checked={formData.fundraiserType === "goal"}
                onChange={onChange}
                className="mr-2"
              />
              <span>Goal Based</span>
            </label>
            <label className="flex items-center cursor-pointer">
              <input
                type="radio"
                name="fundraiserType"
                value="duration"
                checked={formData.fundraiserType === "duration"}
                onChange={onChange}
                className="mr-2"
              />
              <span>Duration Based</span>
            </label>
          </div>
          {errors.fundraiserType && (
            <span className="text-red-500 text-sm mt-1">
              {errors.fundraiserType}
            </span>
          )}

          {/* Conditional Fields based on Fundraiser Type */}
          {formData.fundraiserType === "goal" && (
            <div className="flex flex-col">
              <div className="relative">
                <span className="absolute left-3 top-2 text-gray-500">₱</span>
                <input
                  type="number"
                  id="targetAmount"
                  name="targetAmount"
                  value={formData.targetAmount}
                  onChange={onChange}
                  placeholder="0.00"
                  min="0"
                  max="99999999.99"
                  step="0.01"
                  className={`border rounded p-2 pl-8 w-full ${
                    errors.targetAmount ? "border-red-500" : "border-gray-300"
                  }`}
                />
              </div>
              {errors.targetAmount && (
                <span className="text-red-500 text-sm mt-1">
                  {errors.targetAmount}
                </span>
              )}
            </div>
          )}
          {formData.fundraiserType === "duration" && (
            <div className="flex flex-col">
              <input
                type="date"
                id="targetDate"
                name="targetDate"
                value={formData.targetDate}
                onChange={onChange}
                className={`border rounded p-2 ${
                  errors.targetDate ? "border-red-500" : "border-gray-300"
                }`}
              />
              {errors.targetDate && (
                <span className="text-red-500 text-sm mt-1">
                  {errors.targetDate}
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Description */}
      <div className="flex flex-col">
        <label htmlFor="description" className="mb-2 font-medium">
          Description <span className="text-red-500">*</span>
        </label>
        <textarea
          id="description"
          name="description"
          value={formData.description}
          onChange={onChange}
          placeholder="Describe your fundraiser in detail..."
          rows={6}
          className={`border rounded p-2 resize-none ${
            errors.description ? "border-red-500" : "border-gray-300"
          }`}
        />
        <div className="flex justify-between mt-1">
          {errors.description ? (
            <span className="text-red-500 text-sm">{errors.description}</span>
          ) : (
            <span className="text-gray-500 text-sm">Minimum 20 characters</span>
          )}
          <span className="text-gray-500 text-sm">
            {formData.description.length} characters
          </span>
        </div>
      </div>
    </div>
  );
};

export default SecondStep;
