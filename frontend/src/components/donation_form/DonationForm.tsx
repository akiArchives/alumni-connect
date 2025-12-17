import Card from "./components/Card";
import DonorInformation from "./components/DonorInformation";
import DonationSummary from "./components/DonationSummary";
import PaymentMethod from "./components/PaymentMethod";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import type { DonationFormData } from "../../types/DonationForm";
import { createDonation } from "../../services/api";
import { useAuth } from "../../Auth/auth_lib/context/auth_context";
import IconButton from "../../assets/Icon_Button.svg";

interface DonationFormProps {
  fundraiserId: string;
  fundraiserName: string;
  organizerName: string;
}

const DonationForm = ({
  fundraiserId,
  fundraiserName,
  organizerName,
}: DonationFormProps) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const storageKey = `donation_form_${fundraiserId}`;

  {
    /* step state */
  }
  const [formData, setFormData] = useState<DonationFormData>(() => {
    // Load saved form data from sessionStorage
    const saved = sessionStorage.getItem(storageKey);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse saved form data", e);
      }
    }
    return {
      firstName: "",
      lastName: "",
      email: "",
      organization: "",
      message: "",
      amount: 0,
      paymentMethod: "card",
      isAnonymous: false,
      hideAmount: false,
    };
  });
  const [step, setStep] = useState(1);
  const [amountError, setAmountError] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Error states for Step 1 (Donor Information)
  const [donorErrors, setDonorErrors] = useState({
    firstName: "",
    lastName: "",
    email: "",
  });

  // Email validation helper
  const isValidEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  // Validation function for Step 1
  const validateStep1 = (): boolean => {
    const errors = {
      firstName: "",
      lastName: "",
      email: "",
    };
    let isValid = true;

    // Validate first name
    if (!formData.firstName.trim()) {
      errors.firstName = "First name is required";
      isValid = false;
    }

    // Validate last name
    if (!formData.lastName.trim()) {
      errors.lastName = "Last name is required";
      isValid = false;
    }

    // Validate email
    if (!formData.email.trim()) {
      errors.email = "Email is required";
      isValid = false;
    } else if (!isValidEmail(formData.email)) {
      errors.email = "Please enter a valid email address";
      isValid = false;
    }

    setDonorErrors(errors);
    return isValid;
  };

  // Validation function for Step 2
  const validateStep2 = (): boolean => {
    if (formData.amount <= 0) {
      setAmountError(true);
      return false;
    }
    setAmountError(false);
    return true;
  };

  // Handle navigation with validation
  const handleNext = () => {
    if (step === 1) {
      // Validate Step 1 before proceeding
      if (validateStep1()) {
        setStep((s) => Math.min(s + 1, 3));
      }
    } else if (step === 2) {
      // Validate Step 2 before proceeding
      if (validateStep2()) {
        setStep((s) => Math.min(s + 1, 3));
      }
    } else {
      setStep((s) => Math.min(s + 1, 3));
    }
  };

  const handleBack = () => {
    setAmountError(false); // Clear errors when going back
    setDonorErrors({ firstName: "", lastName: "", email: "" });
    setStep((s) => Math.max(s - 1, 1));
  };

  // Handle form submission - creates donation record and prepares for PayMaya
  const handleSubmit = async () => {
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      // Prepare donation data
      const donationData = {
        donor: {
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          organization: formData.organization || undefined,
        },
        donation: {
          amount: formData.amount,
          message: formData.message || undefined,
          isAnonymous: formData.isAnonymous,
          hideAmount: formData.hideAmount,
        },
        fundraiserId: fundraiserId,
      };

      // Save form data to sessionStorage before redirecting
      sessionStorage.setItem(storageKey, JSON.stringify(formData));

      // Call backend API to create donation record
      const response = await createDonation(donationData);

      // Redirect to PayMaya checkout page
      if (response.checkout_url) {
        window.location.href = response.checkout_url;
      } else {
        throw new Error("No checkout URL received from PayMaya");
      }
    } catch (error) {
      console.error("Error creating donation:", error);
      setSubmitError(
        error instanceof Error ? error.message : "Failed to create donation"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Clear form data on mount if coming from success page
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get("clear") === "true") {
      sessionStorage.removeItem(storageKey);
    }
  }, [storageKey]);

  const handleBackToFundraiser = () => {
    // Clear saved form data when voluntarily going back
    sessionStorage.removeItem(storageKey);
    navigate(`/fundraiser/${fundraiserId}`);
  };

  if (user?.is_admin) {
    return (
      <>
        <div className="flex flex-col w-full md:w-[47%] mx-auto">
          <div>
            <h1 className="text-2xl text-center font-bold m-4">
              DONATION FORM
            </h1>
            <div className=" flex flex-col w-full bg-red-50 border border-red-200 rounded-lg p-6 mb-6">
              <div className="">
                <div className="flex flex-row justify-center">
                  {/* Alert Icon */}
                  <div className="w-[60%] flex flex-row">
                    <div className=" content-center">
                      <div className="self-center">
                        <img
                          src={IconButton}
                          alt="Alert"
                          className="h-6 w-6 "
                        />
                      </div>
                    </div>
                    {/* Alert Message */}
                    <div className="ml-3 flex-1">
                      <p className="text-base text-red-800">
                        Admins are not allowed to donate
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Back Button */}
              <div className="flex justify-end">
                <button
                  onClick={() => navigate("/home")}
                  className="bg-[#9E2A2B] hover:bg-[#c55052] text-white font-medium py-2 px-6 rounded-md transition duration-200 ease-in-out transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                >
                  Back
                </button>
              </div>

              {/* Additional Info (Optional) TO DO: add other info and option to resend verification email */}
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <div className="flex flex-col w-full md:w-[47%] mx-auto">
      <div>
        <h1 className="text-2xl text-center font-bold m-4">DONATION FORM</h1>

        {submitError && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {submitError}
          </div>
        )}

        <Card
          currentStep={step}
          totalSteps={3}
          onBack={handleBack}
          onNext={handleNext}
          onSubmit={handleSubmit}
          onBackToFundraiser={handleBackToFundraiser}
          isSubmitting={isSubmitting}
        >
          {step === 1 && (
            <DonorInformation
              formData={formData}
              setFormData={setFormData}
              errors={donorErrors}
              setErrors={setDonorErrors}
            />
          )}
          {step === 2 && (
            <PaymentMethod
              formData={formData}
              setFormData={setFormData}
              amountError={amountError}
              setAmountError={setAmountError}
            />
          )}
          {step === 3 && (
            <DonationSummary
              formData={formData}
              fundraiserName={fundraiserName}
              organizerName={organizerName}
            />
          )}
        </Card>
      </div>
    </div>
  );
};

export default DonationForm;
