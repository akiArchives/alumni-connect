import { useState } from "react";
import { approveFundraiser, getFundraiser } from "../services/api";
import checkIcon from "../assets/check.png";
import type { Fundraiser } from "../types/fundraiser";

interface ApproveFundraiserProps {
  fundraiser: Fundraiser;
  onApproved: (updatedFundraiser: Fundraiser) => void;
}

function ApproveFundraiser({ fundraiser, onApproved }: ApproveFundraiserProps) {
  const [showApprovalModal, setShowApprovalModal] = useState(false);

  const handleApprove = async () => {
    try {
      await approveFundraiser(fundraiser.fundraiser_id, "approved");
      const updatedFundraiser = await getFundraiser(fundraiser.fundraiser_id);
      onApproved(updatedFundraiser);
      setShowApprovalModal(false);

      // Success notification
      const notification = document.createElement("div");
      notification.className =
        "fixed top-20 right-4 bg-green-600 text-white px-6 py-3 rounded-lg shadow-lg z-[9999] flex items-center gap-2";
      notification.innerHTML = `<img src="${checkIcon}" alt="Check" class="w-5 h-5" /><span>Fundraiser approved successfully!</span>`;
      document.body.appendChild(notification);
      setTimeout(() => notification.remove(), 3000);
    } catch {
      setShowApprovalModal(false);
      alert(
        "Failed to approve fundraiser. Please make sure you're logged in as an admin."
      );
    }
  };

  return (
    <>
      <div className="flex items-center gap-3">
        {/* Approval Status Badge */}
        <span
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold shadow-sm ${
            fundraiser.approval_status === "approved"
              ? "bg-green-50 text-green-700 border-2 border-green-200"
              : "bg-yellow-50 text-yellow-700 border-2 border-yellow-200"
          }`}
        >
          {fundraiser.approval_status === "approved" ? (
            <>
              <svg
                className="w-5 h-5"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clipRule="evenodd"
                />
              </svg>
              <span>Approved</span>
            </>
          ) : (
            <>
              <svg
                className="w-5 h-5"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                  clipRule="evenodd"
                />
              </svg>
              <span>Pending Approval</span>
            </>
          )}
        </span>

        {/* Approve Button (only show for unapproved fundraisers) */}
        {fundraiser.approval_status === "unapproved" && (
          <button
            onClick={() => setShowApprovalModal(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-lg hover:from-green-700 hover:to-green-800 active:scale-95 transition-all duration-200 font-semibold text-sm shadow-lg hover:shadow-xl"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
            <span>Approve Fundraiser</span>
          </button>
        )}
      </div>

      {/* Approval Confirmation Modal */}
      {showApprovalModal && (
        <div
          className="fixed inset-0 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          style={{ backgroundColor: "rgba(255, 255, 255, 0.1)" }}
        >
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 transform transition-all animate-fadeIn">
            <div className="flex items-center justify-center w-16 h-16 mx-auto mb-4 rounded-full bg-green-100">
              <img src={checkIcon} alt="Check" className="w-10 h-10" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 text-center mb-2">
              Approve Fundraiser?
            </h3>
            <p className="text-gray-600 text-center mb-6">
              Are you sure you want to approve{" "}
              <span className="font-semibold text-gray-900">
                "{fundraiser.title}"
              </span>
              ? This action cannot be undone and the fundraiser will be visible
              to all users.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowApprovalModal(false)}
                className="flex-1 px-4 py-2.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleApprove}
                className="flex-1 px-4 py-2.5 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-lg hover:from-green-700 hover:to-green-800 transition-all font-semibold shadow-lg"
              >
                Approve
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default ApproveFundraiser;
