import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import FirstStep from "./first_step";
import SecondStep from "./second_step";
import ThirdStep from "./third_step";
import LastStep from "./last_step";
import AccountNotVerified from "../AccountNotVerified";
import type { FormData, FormErrors } from "../../types/formData";
import {
  validateStep1,
  validateStep2,
  validateStep3,
} from "../../utils/formValidation";
import { useAuth } from "../../Auth/auth_lib/context/auth_context";

// Helper function to get CSRF token from cookie
function getCookie(name: string): string | undefined {
  if (typeof document === "undefined") return undefined;
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) {
    return parts.pop()?.split(";").shift();
  }
  return undefined;
}

const FundraiserForm = () => {
  const navigate = useNavigate();
  const { user, loading, refreshToken } = useAuth();

  useEffect(() => {
    // Check if user is authenticated and verified
    if (!loading) {
      if (!user) {
        // Not logged in - redirect to login
        navigate("/login");
      } else if (user.status === "unverified") {
        // Logged in but not verified - show verification message immediately
        setNotVerified(true);
        setNotVerifiedMessage(
          "Sorry, your account isn't verified yet. Please wait for an account verification email before creating a fundraiser."
        );
      }
    }
  }, [user, loading, navigate]);
  const [currentStep, setCurrentStep] = useState(1);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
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

        // Get CSRF token from cookie
        const csrfToken = getCookie('csrf_access_token');

        // Send to backend API (requires authentication)
        const response = await fetch("/api/fundraisers", {
          method: "POST",
          body: formDataToSend,
          credentials: "include", // Important! Send JWT cookies
          headers: {
            'X-CSRF-TOKEN': csrfToken || ''
          }
          // Don't set Content-Type header - browser will set it automatically with boundary
        });

        // Handle authentication error - token might be expired
        if (response.status === 401) {
          console.log("Token expired, attempting refresh...");
          try {
            await refreshToken();
            // Get new CSRF token after refresh
            const newCsrfToken = getCookie('csrf_access_token');
            
            // Retry the request after refreshing token
            const retryResponse = await fetch("/api/fundraisers", {
              method: "POST",
              body: formDataToSend,
              credentials: "include",
              headers: {
                'X-CSRF-TOKEN': newCsrfToken || ''
              }
            });

            // If retry also fails with 401, redirect to login
            if (retryResponse.status === 401) {
              console.error(
                "Authentication failed after refresh - redirecting to login"
              );
              navigate("/login");
              return;
            }

            // Handle verification error on retry
            if (retryResponse.status === 403) {
              const errorData = await retryResponse.json();
              if (errorData.verified === false) {
                setNotVerified(true);
                setNotVerifiedMessage(
                  errorData.message || "Account not verified"
                );
                return;
              }
            }

            // Success on retry
            if (retryResponse.ok) {
              const result = await retryResponse.json();
              console.log("Form submitted successfully:", result);
              setIsSubmitted(true);
              return;
            }

            // Other error on retry
            const errorData = await retryResponse.json();
            throw new Error(
              errorData.error || `HTTP error! status: ${retryResponse.status}`
            );
          } catch (refreshError) {
            console.error("Token refresh failed:", refreshError);
            navigate("/login");
            return;
          }
        }

        // Handle verification error
        if (response.status === 403) {
          const errorData = await response.json();
          if (errorData.verified === false) {
            // User is not verified - show verification page
            setNotVerified(true);
            setNotVerifiedMessage(errorData.message || "Account not verified");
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
      } catch (error) {
        console.error("Error submitting form:", error);
        alert("Failed to submit form. Please try again.");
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
                        disabled={currentStep === 1}
                        className={`px-6 py-2 rounded-lg text-base transition-colors ${
                          currentStep === 1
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
                          className="px-6 py-2 bg-[#9E2A2B] text-white rounded-lg text-base hover:bg-[#6c1b1c] transition-colors"
                        >
                          Next
                        </button>
                      ) : (
                        <button
                          type="submit"
                          className="px-6 py-2 bg-[#9E2A2B] text-white rounded-lg text-base hover:bg-[#6c1b1c] transition-colors"
                        >
                          Submit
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
