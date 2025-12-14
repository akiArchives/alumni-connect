import type { DonationFormData } from "../../../types/DonationForm";

interface DonorErrors {
  firstName: string;
  lastName: string;
  email: string;
}

interface DonorInformationProps {
  formData: DonationFormData;
  setFormData: (formData: DonationFormData) => void;
  errors: DonorErrors;
  setErrors: (errors: DonorErrors) => void;
}

const DonorInformation = ({
  formData,
  setFormData,
  errors,
  setErrors,
}: DonorInformationProps) => {
  // Clear specific error when user starts typing
  const handleFieldChange = (field: keyof DonorErrors, value: string) => {
    if (field === "firstName") {
      setFormData({ ...formData, firstName: value });
    } else if (field === "lastName") {
      setFormData({ ...formData, lastName: value });
    } else if (field === "email") {
      setFormData({ ...formData, email: value });
    }

    // Clear error for this field
    if (errors[field]) {
      setErrors({ ...errors, [field]: "" });
    }
  };
  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="flex flex-col">
          <label htmlFor="firstName" className="font-medium mb-1">
            First Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={formData.firstName}
            onChange={(e) => handleFieldChange("firstName", e.target.value)}
            id="firstName"
            name="firstName"
            placeholder="First Name"
            className={`border rounded p-2 ${
              errors.firstName ? "border-red-500" : "border-[#B3B3B3]"
            }`}
          />
          {errors.firstName && (
            <p className="text-red-500 text-sm mt-1">{errors.firstName}</p>
          )}
        </div>
        <div className="flex flex-col">
          <label htmlFor="lastName" className="font-medium mb-1">
            Last Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="lastName"
            value={formData.lastName}
            onChange={(e) => handleFieldChange("lastName", e.target.value)}
            name="lastName"
            placeholder="Last Name"
            className={`border rounded p-2 ${
              errors.lastName ? "border-red-500" : "border-[#B3B3B3]"
            }`}
          />
          {errors.lastName && (
            <p className="text-red-500 text-sm mt-1">{errors.lastName}</p>
          )}
        </div>
        <div className="flex flex-col">
          <label htmlFor="email" className="font-medium mb-1">
            Email <span className="text-red-500">*</span>
          </label>
          <input
            type="email"
            id="email"
            value={formData.email}
            onChange={(e) => handleFieldChange("email", e.target.value)}
            name="email"
            placeholder="example@email.com"
            className={`border rounded p-2 ${
              errors.email ? "border-red-500" : "border-[#B3B3B3]"
            }`}
          />
          {errors.email && (
            <p className="text-red-500 text-sm mt-1">{errors.email}</p>
          )}
        </div>

        <div className="flex flex-col">
          <label htmlFor="organization" className="font-medium mb-1">
            Organization (Optional)
          </label>
          <input
            type="text"
            id="organization"
            value={formData.organization}
            onChange={(e) =>
              setFormData({ ...formData, organization: e.target.value })
            }
            name="organization"
            placeholder="Organization Name"
            className="border rounded p-2 border-[#B3B3B3]"
          />
        </div>
      </div>
      <div className="flex flex-col flex-1">
        <label htmlFor="message" className="font-medium mb-1">
          Message (Optional)
        </label>
        <textarea
          id="message"
          value={formData.message}
          onChange={(e) =>
            setFormData({ ...formData, message: e.target.value })
          }
          name="message"
          placeholder="Write a message to the fundraiser organizer..."
          className="border rounded p-2 border-[#B3B3B3] min-h-[100px]"
        />
      </div>
    </>
  );
};

export default DonorInformation;
