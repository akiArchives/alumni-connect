import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { CheckCircle } from "lucide-react";

const DonationSuccess = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [countdown, setCountdown] = useState(10);
  const [referenceNumber, setReferenceNumber] = useState<string | null>(null);
  const donationId = searchParams.get("donation_id");

  useEffect(() => {
    // Verify payment with backend
    const verifyPayment = async () => {
      if (!donationId) return;

      try {
        const response = await fetch(`/api/donations/${donationId}/verify`, {
          credentials: "include",
        });
        const data = await response.json();
        if (data.success && data.donation) {
          setReferenceNumber(data.donation.paymaya_reference_number);
        }
      } catch (error) {
        // Silent fail - user already on success page
      }
    };

    verifyPayment();

    // Clear any saved form data from sessionStorage
    const keys = Object.keys(sessionStorage);
    keys.forEach((key) => {
      if (key.startsWith("donation_form_")) {
        sessionStorage.removeItem(key);
      }
    });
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
  }, [navigate, donationId]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-blue-50 p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
        <div className="flex justify-center mb-6">
          <CheckCircle className="w-20 h-20 text-green-500" />
        </div>

        <h1 className="text-3xl font-bold text-gray-800 mb-4">
          Payment Successful!
        </h1>

        <p className="text-gray-600 mb-6">
          Thank you for your generous donation! Your payment has been processed
          successfully.
        </p>

        <div className="space-y-3 mb-6">
          {donationId && (
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-sm text-gray-500 mb-1">Donation ID</p>
              <p className="font-mono text-sm font-semibold text-gray-800">
                {donationId}
              </p>
            </div>
          )}

          {referenceNumber && (
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-sm text-gray-500 mb-1">Reference Number</p>
              <p className="font-mono text-sm font-semibold text-gray-800">
                {referenceNumber}
              </p>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <p className="text-sm text-gray-500">
            A confirmation email has been sent to your email address.
          </p>

          <div className="border-t pt-4">
            <p className="text-sm text-gray-600 mb-4">
              Redirecting to home page in{" "}
              <span className="font-bold text-green-600">{countdown}</span>{" "}
              seconds...
            </p>

            <button
              onClick={() => navigate("/")}
              className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
            >
              Return to Home
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DonationSuccess;
