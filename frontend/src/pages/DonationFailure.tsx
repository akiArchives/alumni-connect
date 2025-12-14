import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { XCircle } from "lucide-react";

const DonationFailure = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [countdown, setCountdown] = useState(15);
  const donationId = searchParams.get("donation_id");

  useEffect(() => {
    // Countdown timer
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          navigate("/");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [navigate]);

  const handleRetry = () => {
    // Find the fundraiser ID from sessionStorage keys
    const keys = Object.keys(sessionStorage);
    const donationFormKey = keys.find((key) =>
      key.startsWith("donation_form_")
    );

    if (donationFormKey) {
      // Extract fundraiser ID from key: donation_form_{fundraiserId}
      const fundraiserId = donationFormKey.replace("donation_form_", "");
      navigate(`/fundraiser/${fundraiserId}/donate`);
    } else {
      // Fallback to fundraisers page if no saved form data
      navigate("/fundraisers");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 to-orange-50 p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
        <div className="flex justify-center mb-6">
          <XCircle className="w-20 h-20 text-red-500" />
        </div>

        <h1 className="text-3xl font-bold text-gray-800 mb-4">
          Payment Failed
        </h1>

        <p className="text-gray-600 mb-6">
          Unfortunately, your payment could not be processed. Please check your
          payment details and try again.
        </p>

        {donationId && (
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <p className="text-sm text-gray-500 mb-1">Reference ID</p>
            <p className="font-mono text-sm font-semibold text-gray-800">
              {donationId}
            </p>
          </div>
        )}

        <div className="space-y-4">
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
            <p className="text-sm text-yellow-800">
              <strong>Common issues:</strong>
              <ul className="list-disc list-inside mt-2 text-left">
                <li>Insufficient funds</li>
                <li>Incorrect card details</li>
                <li>Card not enabled for online transactions</li>
              </ul>
            </p>
          </div>

          <div className="border-t pt-4">
            <p className="text-sm text-gray-600 mb-4">
              Redirecting to home page in{" "}
              <span className="font-bold text-red-600">{countdown}</span>{" "}
              seconds...
            </p>

            <div className="space-y-2">
              <button
                onClick={handleRetry}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
              >
                Try Again
              </button>

              <button
                onClick={() => navigate("/")}
                className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-3 px-6 rounded-lg transition-colors"
              >
                Return to Home
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DonationFailure;
