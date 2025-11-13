import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import FirstStep from "../components/fundraiser_form/first_step";
import SecondStep from "../components/fundraiser_form/second_step";
import ThirdStep from "../components/fundraiser_form/third_step";
import LastStep from "../components/fundraiser_form/last_step";
import AccountNotVerified from "../components/AccountNotVerified";
import type { FormData, FormErrors } from "../types/formData";
import {
  validateStep1,
  validateStep2,
  validateStep3,
} from "../utils/formValidation";

const FundraiserForm = () => {
  useEffect(() => {
    // Check if user is authenticated
    // If not, redirect to login
    const checkAuth = async () => {
      const response = await fetch("http://localhost:5000/api/auth/check", {
        credentials: "include",
      });
      if (!response.ok) {
        navigate("/login");
      }
    };
    checkAuth();
  }, []);

  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notVerified, setNotVerified] = useState(false);
  const [notVerifiedMessage, setNotVerifiedMessage] = useState("");
  const [formData, setFormData] = useState<FormData>({
    // Step 1
    firstName: "",
    lastName: "",
    organization: "",
    idNumber: "",
    program: "",
    yearGraduated: "",
    email: "",
    contactNo: "",
    // Step 2
    fundraiserTitle: "",
    fundraiserType: "",
    targetAmount: "",
    targetDate: "",
    description: "",
    // Step 3
    fundraiserIcon: null,
    imageAlbum: [],
  });

  const totalSteps = 3;

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: "",
      });
    }
  };

  const handleFileChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    fieldName: string
  ) => {
    if (fieldName === "fundraiserIcon") {
      const file = e.target.files?.[0] || null;
      setFormData({
        ...formData,
        fundraiserIcon: file,
      });
    } else if (fieldName === "imageAlbum") {
      const files = e.target.files ? Array.from(e.target.files) : [];
      setFormData({
        ...formData,
        imageAlbum: files,
      });
    }
    // Clear error when user selects a file
    if (errors[fieldName]) {
      setErrors({
        ...errors,
        [fieldName]: "",
      });
    }
  };

  const validateCurrentStep = (): boolean => {
    let stepErrors: FormErrors = {};

    switch (currentStep) {
      case 1:
        stepErrors = validateStep1(formData);
        break;
      case 2:
        stepErrors = validateStep2(formData);
        break;
      case 3:
        stepErrors = validateStep3(formData);
        break;
    }

    setErrors(stepErrors);
    return Object.keys(stepErrors).length === 0;
  };

  const handleNext = () => {
    if (validateCurrentStep() && currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      setErrors({}); // Clear errors when going back
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (validateCurrentStep()) {
      setIsSubmitting(true); // Start loading
      try {
        // Create FormData object for file upload
        const formDataToSend = new FormData();

        // Add all text fields
        formDataToSend.append("firstName", formData.firstName);
        formDataToSend.append("lastName", formData.lastName);
        formDataToSend.append("organization", formData.organization);
        formDataToSend.append("idNumber", formData.idNumber);
        formDataToSend.append("program", formData.program);
        formDataToSend.append("yearGraduated", formData.yearGraduated);
        formDataToSend.append("email", formData.email);
        formDataToSend.append("contactNo", formData.contactNo);
        formDataToSend.append("fundraiserTitle", formData.fundraiserTitle);
        formDataToSend.append("fundraiserType", formData.fundraiserType);
        formDataToSend.append("targetAmount", formData.targetAmount);
        formDataToSend.append("targetDate", formData.targetDate);
        formDataToSend.append("description", formData.description);

        // Add fundraiser icon file
        if (formData.fundraiserIcon) {
          formDataToSend.append("fundraiserIcon", formData.fundraiserIcon);
        }

        // Add image album files
        formData.imageAlbum.forEach((file) => {
          formDataToSend.append(`imageAlbum`, file);
        });

        console.log("Submitting form data...");

        // Send to backend API (requires authentication)
        const response = await fetch("http://localhost:5000/api/fundraisers", {
          method: "POST",
          body: formDataToSend,
          credentials: "include", // Important! Send JWT cookies
          // Don't set Content-Type header - browser will set it automatically with boundary
        });

        // Handle verification error
        if (response.status === 403) {
          const errorData = await response.json();
          if (errorData.verified === false) {
            // User is not verified - show verification page
            setNotVerified(true);
            setNotVerifiedMessage(errorData.message || "Account not verified");
            setIsSubmitting(false); // Stop loading
            return;
          }
        }

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(
            errorData.error || `HTTP error! status: ${response.status}`
          );
        }

        const result = await response.json();
        console.log("Form submitted successfully:", result);

        // Show success screen
        setIsSubmitted(true);
        setIsSubmitting(false); // Stop loading
      } catch (error) {
        console.error("Error submitting form:", error);
        alert("Failed to submit form. Please try again.");
        setIsSubmitting(false); // Stop loading on error
      }
    }
  };

  const handleGoHome = () => {
    // Navigate to home page or reset form
    window.location.href = "/"; // Or use React Router navigation
  };

  const stepTitles = ["1. Organizer Info", "2. Fundraiser Details", "3. Media"];

  return (
    <div className=" w-full mx-auto bg-gray-50 px-[50px] pb-[20px]">
      {/* Show Account Not Verified Page if user is not verified */}
      {notVerified ? (
        <AccountNotVerified message={notVerifiedMessage} />
      ) : (
        <div className=" md:w-[60%] mx-auto px-4">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold text-[#800000]">
              START A FUNDRAISER
            </h1>
          </div>

          <div className="flex flex-col self-center  bg-white rounded-xl shadow-xl p-6 mb-6 gap-2">
            {/* Show Success Screen or Form */}
            {isSubmitted ? (
              <LastStep onGoHome={handleGoHome} />
            ) : (
              <>
                {/* Progress Steps */}
                <div className="flex justify-between items-center">
                  {stepTitles.map((title, index) => {
                    const stepNumber = index + 1;
                    const isActive = stepNumber === currentStep;
                    const isCompleted = stepNumber < currentStep;
                    return (
                      <div
                        key={stepNumber}
                        className="flex flex-col items-center flex-1"
                      >
                        <div
                          className={`text-sm md:text-xl text-center ${
                            isCompleted
                              ? "font-semibold text-[#800000]"
                              : isActive
                              ? "font-semibold text-[#800000]"
                              : "text-[#909294]"
                          }`}
                        >
                          {title}
                        </div>
                      </div>
                    );
                  })}
                </div>
                {/* Progress Bar */}
                <div className="w-full bg-[#E3E3E3] rounded-full h-2   mt-4">
                  <div
                    className="bg-[#9E2A2B] h-2 rounded-full transition-all duration-300"
                    style={{ width: `${(currentStep / totalSteps) * 100}%` }}
                  ></div>
                </div>

                {/* Form Content */}
                <form onSubmit={handleSubmit}>
                  {currentStep === 1 && (
                    <FirstStep
                      formData={formData}
                      errors={errors}
                      onChange={handleChange}
                      onFileChange={handleFileChange}
                    />
                  )}
                  {currentStep === 2 && (
                    <SecondStep
                      formData={formData}
                      errors={errors}
                      onChange={handleChange}
                      onFileChange={handleFileChange}
                    />
                  )}
                  {currentStep === 3 && (
                    <ThirdStep
                      formData={formData}
                      errors={errors}
                      onChange={handleChange}
                      onFileChange={handleFileChange}
                    />
                  )}

                  {/* Navigation Buttons */}
                  <div className="flex flex-row-reverse  mt-auto pt-3 border-gray-200">
                    <div className="flex gap-4 flex-row">
                      <button
                        type="button"
                        onClick={handlePrevious}
                        disabled={currentStep === 1 || isSubmitting}
                        className={`px-6 py-2 rounded-lg text-base transition-colors ${
                          currentStep === 1 || isSubmitting
                            ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                            : "bg-[#2C2C2C] text-white hover:bg-gray-400"
                        }`}
                      >
                        Back
                      </button>
                      {currentStep < totalSteps ? (
                        <button
                          type="button"
                          onClick={handleNext}
                          disabled={isSubmitting}
                          className="px-6 py-2 bg-[#9E2A2B] text-white rounded-lg text-base hover:bg-[#6c1b1c] transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
                        >
                          Next
                        </button>
                      ) : (
                        <button
                          type="submit"
                          disabled={isSubmitting}
                          className={`px-6 py-2 rounded-lg text-base transition-colors flex items-center gap-2 ${
                            isSubmitting
                              ? "bg-gray-400 cursor-not-allowed"
                              : "bg-[#9E2A2B] hover:bg-[#6c1b1c]"
                          } text-white`}
                        >
                          {isSubmitting ? (
                            <>
                              <svg
                                className="animate-spin h-5 w-5 text-white"
                                xmlns="http://www.w3.org/2000/svg"
                                fill="none"
                                viewBox="0 0 24 24"
                              >
                                <circle
                                  className="opacity-25"
                                  cx="12"
                                  cy="12"
                                  r="10"
                                  stroke="currentColor"
                                  strokeWidth="4"
                                ></circle>
                                <path
                                  className="opacity-75"
                                  fill="currentColor"
                                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                ></path>
                              </svg>
                              Submitting...
                            </>
                          ) : (
                            "Submit"
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default FundraiserForm;
