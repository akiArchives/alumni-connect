import avatar from "../../../assets/Avatar.svg";
import type { DonationFormData } from "../../../types/DonationForm";

interface DonationSummaryProps {
  formData: DonationFormData;
}

const DonationSummary = ({ formData }: DonationSummaryProps) => {
  return (
    <>
      <div className="flex flex-col gap-4">
        <div className="flex flex-row gap-2">
          <div>
            <img src={avatar} alt="" />
          </div>
          <div className="flex-col">
            <div className="font-semibold text-[#800000] text-lg">
              Name of Fundraiser
            </div>
            <div>Name of Organizer/ Affiliation</div>
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex flex-row gap-2 text-base">
            <p className="font-semibold text-[#800000]">Donor Name:</p>
            <p>
              {formData.firstName} {formData.lastName}
            </p>
          </div>
          <div className="flex flex-row gap-2 text-base">
            <p className="font-semibold text-[#800000]">Email Address:</p>
            <p>{formData.email}</p>
          </div>
          <div className="flex flex-row gap-2 text-base">
            <p className="font-semibold text-[#800000]">Donation Amount:</p>
            <p>₱{formData.amount.toFixed(2)}</p>
          </div>
          {formData.organization && (
            <div className="flex flex-row gap-2 text-base">
              <p className="font-semibold text-[#800000]">Organization:</p>
              <p>{formData.organization}</p>
            </div>
          )}
          {formData.message && (
            <div className="flex flex-row gap-2 text-base">
              <p className="font-semibold text-[#800000]">Message:</p>
              <p>{formData.message}</p>
            </div>
          )}
          <div className="flex flex-row gap-2 text-base">
            <p className="font-semibold text-[#800000]">Anonymous Donation:</p>
            <p>{formData.isAnonymous ? "Yes" : "No"}</p>
          </div>
          <div className="flex flex-row gap-2 text-base">
            <p className="font-semibold text-[#800000]">
              Hide Donation Amount:
            </p>
            <p>{formData.hideAmount ? "Yes" : "No"}</p>
          </div>
        </div>
      </div>
    </>
  );
};

export default DonationSummary;
