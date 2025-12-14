import type { DonationFormData } from "../../../types/DonationForm";

interface PaymentMethodProps {
  formData: DonationFormData;
  setFormData: (formData: DonationFormData) => void;
  amountError: boolean;
  setAmountError: (error: boolean) => void;
}
const PaymentMethod = ({
  formData,
  setFormData,
  amountError,
  setAmountError,
}: PaymentMethodProps) => {
  function makeAnonymous() {
    setFormData({ ...formData, isAnonymous: !formData.isAnonymous });
  }

  function hideAmount() {
    setFormData({ ...formData, hideAmount: !formData.hideAmount });
  }
  return (
    <>
      <div className="flex flex-col gap-2">
        <div className="flex flex-col">
          <label htmlFor="Amount">Amount</label>
          <input
            type="number"
            id="Amount"
            name="Amount"
            min="0"
            className={`border rounded p-2 ${
              amountError ? "border-red-500" : "border-[#B3B3B3]"
            }`}
            value={formData.amount === 0 ? "" : formData.amount}
            placeholder="0"
            onChange={(e) => {
              const stringValue = e.target.value;
              setAmountError(false); // Clear error when user starts typing

              if (stringValue === "") {
                setFormData({ ...formData, amount: 0 });
                return;
              }
              const value = parseFloat(stringValue);

              if (!isNaN(value) && value >= 0) {
                setFormData({ ...formData, amount: value });
              }
            }}
          />
          {amountError && (
            <p className="text-red-500 text-sm mt-1">
              Donation amount must be greater than 0
            </p>
          )}
        </div>
        {/* hide options */}
        <form action="">
          <div className="flex flex-col gap-2 mt-4">
            <div>
              <input
                type="checkbox"
                id="hideName"
                name="hideName"
                onChange={makeAnonymous}
              />
              <label htmlFor="hideName">
                {" "}
                Make my Donation Anonymous
                <p className="indent-4.5 text-[#757575]">
                  Your name will not be displayed publicly on the fundraiser
                  page
                </p>
              </label>
            </div>
            <div>
              <input
                type="checkbox"
                id="hideAmount"
                name="hideAmount"
                onChange={hideAmount}
              />
              <label htmlFor="hideHideAmount">
                {" "}
                Hide my Donation Amount
                <p className="indent-4.5 text-[#757575]">
                  Your donation amount will not be displayed publicly on the
                  fundraiser page
                </p>
              </label>
            </div>
          </div>
        </form>
      </div>
    </>
  );
};

export default PaymentMethod;
