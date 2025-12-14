import React, { useState, useEffect, useRef } from "react";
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
import { useToast } from "../../utils/toast_context";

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
  const { showToast } = useToast()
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
      } else if (user.status === "admin") {
        setNotVerified(true);
        setNotVerifiedMessage(
          "Sorry, Admins are not allowed to create fundraisers. You need a regular verified account to create one."
        );
      }
    }
  }, [user, loading, navigate]);
  const [currentStep, setCurrentStep] = useState(1);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [notVerified, setNotVerified] = useState(false);
  const [notVerifiedMessage, setNotVerifiedMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const lastSubmitTimeRef = useRef(0);
  const [iconPreview, setIconPreview] = useState<string | null>(null);
  const [albumPreviews, setAlbumPreviews] = useState<string[]>([]);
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

      // Create preview for icon
      if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setIconPreview(reader.result as string);
        };
        reader.readAsDataURL(file);
      } else {
        setIconPreview(null);
      }
    } else if (fieldName === "imageAlbum") {
      const files = e.target.files ? Array.from(e.target.files) : [];
      setFormData({
        ...formData,
        imageAlbum: files,
      });

      // Create previews for album images
      if (files.length > 0) {
        const previews: string[] = [];
        files.forEach((file) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            previews.push(reader.result as string);
            if (previews.length === files.length) {
              setAlbumPreviews(previews);
            }
          };
          reader.readAsDataURL(file);
        });
      } else {
        setAlbumPreviews([]);
      }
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
    console.log("=== handleNext called ===");
    console.log("Current step before validation:", currentStep);
    console.log("Total steps:", totalSteps);

    if (validateCurrentStep() && currentStep < totalSteps) {
      const nextStep = currentStep + 1;
      console.log("Validation passed - advancing to step:", nextStep);
      setCurrentStep(nextStep);
      setIsSubmitting(false); // Reset submitting state when navigating

      // Update the last submit time to prevent immediate submission after navigation
      lastSubmitTimeRef.current = Date.now();

      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      console.log("Cannot advance - validation failed or already on last step");
    }
  };

  const handlePrevious = () => {
    console.log("=== handlePrevious called ===");
    console.log("Current step before going back:", currentStep);

    if (currentStep > 1) {
      const prevStep = currentStep - 1;
      console.log("Going back to step:", prevStep);
      setCurrentStep(prevStep);
      setErrors({}); // Clear errors when going back
      setIsSubmitting(false); // Reset submitting state when navigating

      // Update the last submit time to prevent immediate submission after navigation
      lastSubmitTimeRef.current = Date.now();

      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      console.log("Cannot go back - already on first step");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLFormElement>) => {
    // Prevent Enter key from submitting form except on last step
    if (e.key === "Enter" && currentStep !== totalSteps) {
      e.preventDefault();
      // Optionally trigger Next button instead
      if (currentStep < totalSteps) {
        handleNext();
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();

    // Debounce mechanism: prevent submissions within 500ms
    const now = Date.now();
    if (now - lastSubmitTimeRef.current < 500) {
      console.log(
        "Form submission blocked - debounced (too soon after last attempt)"
      );
      return;
    }
    lastSubmitTimeRef.current = now;

    // Only allow submission on the last step
    if (currentStep !== totalSteps) {
      console.log(
        "Form submission blocked - not on final step. Current step:",
        currentStep
      );
      return;
    }

    console.log("Form submission started on step:", currentStep);

    if (isSubmitting) {
      console.log("Form submission blocked - already submitting");
      return; // Prevent duplicate clicks
    }

    if (!validateCurrentStep()) {
      console.log("Form submission blocked - validation failed");
      return;
    }

    setIsSubmitting(true);
    console.log("isSubmitting set to true");
    try {
      const formDataToSend = new FormData();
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

      if (formData.fundraiserIcon) {
        formDataToSend.append("fundraiserIcon", formData.fundraiserIcon);
      }
      formData.imageAlbum.forEach((file) => {
        formDataToSend.append("imageAlbum", file);
      });

      const csrfToken = getCookie("csrf_access_token");

      const doPost = async (csrf: string | undefined | null) => {
        return fetch("/api/fundraisers", {
          method: "POST",
          body: formDataToSend,
          credentials: "include",
          headers: { "X-CSRF-TOKEN": csrf || "" },
        });
      };

      let response = await doPost(csrfToken);

      if (response.status === 401) {
        try {
          await refreshToken();
          const newCsrfToken = getCookie("csrf_access_token");
          response = await doPost(newCsrfToken);

          if (response.status === 401) {
            navigate("/login");
            return;
          }
        } catch {
          navigate("/login");
          return;
        }
      }

      if (response.status === 403) {
        const errorData = await response.json();
        if (errorData.verified === false) {
          setNotVerified(true);
          setNotVerifiedMessage(errorData.message || "Account not verified");
          return;
        }
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.error || `HTTP error! status: ${response.status}`
        );
      }

      const result = await response.json();
      console.log("Form submitted successfully:", result);
      setIsSubmitted(true); // keep disabled if you want
    } catch (err) {
      console.error("Error submitting form:", err);
      showToast("danger","Failed to submit form. Please try again.");
    } finally {
      // Re-enable if not final-submitted; or leave disabled if you prefer
      if (!isSubmitted) setIsSubmitting(false);
    }
  };

  const handleGoHome = () => {
    // Navigate to home page or reset form
    window.location.href = "/home"; // Or use React Router navigation
  };

  const stepTitles = ["1. Organizer Info", "2. Fundraiser Details", "3. Media"];

  return (
    <div className=" w-full mx-auto bg-white-50 px-[50px] pb-[20px]">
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
                <form onSubmit={handleSubmit} onKeyDown={handleKeyDown}>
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
                      iconPreview={iconPreview}
                      albumPreviews={albumPreviews}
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
                          disabled={isSubmitting || isSubmitted}
                          className="px-6 py-2 bg-[#9E2A2B] text-white rounded-lg text-base hover:bg-[#6c1b1c] transition-colors"
                          aria-busy={isSubmitting}
                        >
                          {isSubmitting ? "Submitting..." : "Submit"}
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
