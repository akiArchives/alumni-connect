import Card from "./components/Card";
import DonorInformation from "./components/DonorInformation";
import DonationSummary from "./components/DonationSummary";
import PaymentMethod from "./components/PaymentMethod";
import { useState } from "react";
import type { DonationFormData } from "../../types/DonationForm";
import { createDonation } from "../../services/api";
interface DonationFormProps {
  fundraiserId: string;
}

const DonationForm = ({ fundraiserId }: DonationFormProps) => {
  {
    /* step state */
  }
  const [formData, setFormData] = useState<DonationFormData>({
    firstName: "",
    lastName: "",
    email: "",
    organization: "",
    message: "",
    amount: 0,
    paymentMethod: "card",
    isAnonymous: false,
    hideAmount: false,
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

      // Call backend API to create donation record
      const response = await createDonation(donationData);

      console.log("Donation created successfully:", response);

      // TODO: Your teammate will add PayMaya integration here
      // They will:
      // 1. Add PayMaya API call to backend (using response.donation_id)
      // 2. Backend will call PayMaya Create Checkout API
      // 3. Backend returns PayMaya redirectUrl
      // 4. Frontend redirects user to PayMaya checkout page

      // For now, show success message
      alert(
        `Donation record created! Donation ID: ${response.donation_id}\n\nYour teammate will add PayMaya redirect here.`
      );
    } catch (error) {
      console.error("Error creating donation:", error);
      setSubmitError(
        error instanceof Error ? error.message : "Failed to create donation"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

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
          {step === 3 && <DonationSummary formData={formData} />}
        </Card>
      </div>
    </div>
  );
};

export default DonationForm;
