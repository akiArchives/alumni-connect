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
  const [confirmCheck, setConfirmCheck] = useState(false);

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
        <div className="fixed inset-0 z-50 flex items-center justify-center" role="dialog" aria-modal="true">
          <div className="absolute inset-0 backdrop-contrast-50" />
          <div className="relative bg-white p-6 rounded-lg shadow-lg max-w-md w-full">
            <button 
              onClick={() => setShowApprovalModal(false)} 
              className="absolute top-3 right-3 text-gray-500 hover:text-gray-700"
            >
              ✕
            </button>
            <h2 className="text-2xl font-bold mb-4 text-center border-b-2 border-gray-300">
              Approve {fundraiser.title}?
            </h2>
            <div className="flex justify-center mb-5">
              <div className="grid grid-cols-3 gap-y-2 gap-x-6">
                <p className="text-center text-black col-span-1">Title:</p>
                <p className="text-black/90 col-span-2">{fundraiser.title}</p>

                <p className="text-center text-black">Status:</p>
                <p className="text-yellow-600 col-span-2">Pending Approval</p>

                <p className="text-center text-black">Organizer:</p>
                <p className="text-black/90 col-span-2">{fundraiser.organizer_name}</p>

                {Number(fundraiser.goal_money || 0) > 0 ? (
                  <>
                    <p className="text-center text-black col-span-1">Goal:</p>
                    <p className="text-black/90 col-span-2">₱{Number(fundraiser.goal_money || 0).toFixed(2)}</p>
                  </>
                ) : (
                  <>
                    <p className="text-center text-black col-span-1">End Date:</p>
                    <p className="text-black/90 col-span-2">
                      {fundraiser.goal_date ? new Date(fundraiser.goal_date).toLocaleDateString() : "N/A"}
                    </p>
                  </>
                )}

                <p className="text-center text-black col-span-1">Description:</p>
                <p className="text-black/90 col-span-2 text-sm max-h-20 overflow-y-auto">
                  {fundraiser.description || "No description provided"}
                </p>
              </div>
            </div>
            <div className="mb-2 pt-2 flex items-center gap-2 justify-center border-t border-gray-300">
              <input
                type="checkbox"
                id="confirm-info"
                checked={confirmCheck}
                onChange={e => setConfirmCheck(e.target.checked)}
              />
              <label htmlFor="confirm-info" className="cursor-pointer select-none text-sm">
                I confirm that this fundraiser meets approval criteria.
              </label>
            </div>
            <div className="flex justify-end pt-2 border-t-2 border-gray-300">
              <div className="mr-3">
                <button
                  onClick={() => {
                    setShowApprovalModal(false);
                    setConfirmCheck(false);
                  }}
                  className="px-4 py-2 bg-gray-700 hover:bg-gray-800
                          rounded-2xl text-white text-lg cursor-pointer transition-opacity"
                >
                  Cancel
                </button>
              </div>
              <div className="mr-3">
                <button
                  disabled={!confirmCheck}
                  onClick={handleApprove}
                  className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded-2xl text-white text-lg
                            cursor-pointer transition-opacity disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  Approve
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default ApproveFundraiser;
