import React from "react";
import { useNavigate } from "react-router-dom";
import Eye from "../../assets/Eye.svg";
import Edit from "../../assets/Edit.svg";
import type { FundraiserUI } from "./types";

interface FundraiserTableProps {
  fundraisers: FundraiserUI[];
  selectedFundraiser: FundraiserUI | null;
  onView: (f: FundraiserUI) => void;
  onEdit: (f: FundraiserUI) => void;
}

const FundraiserTable: React.FC<FundraiserTableProps> = ({
  fundraisers,
  selectedFundraiser,
  onView,
  onEdit,
}) => {
  const navigate = useNavigate();

  return (
    <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 w-[1511px] mx-auto mb-8">
      <h2 className="font-semibold text-gray-700 text-lg mb-4">Fundraisers</h2>
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="border-b bg-gray-50">
            <th className="text-left py-3 px-2 font-medium text-gray-600">
              Fundraiser Title
            </th>
            <th className="text-left py-3 px-2 font-medium text-gray-600">
              Status
            </th>
            <th className="text-left py-3 px-2 font-medium text-gray-600">
              Goal
            </th>
            <th className="text-left py-3 px-2 font-medium text-gray-600">
              Raised
            </th>
            <th className="text-left py-3 px-2 font-medium text-gray-600">
              Donors
            </th>
            <th className="text-left py-3 px-2 font-medium text-gray-600">
              End Date
            </th>
            <th className="text-center py-3 px-2 font-medium text-gray-600">
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {fundraisers.map((f) => (
            <tr
              key={f.id}
              className={`border-b hover:bg-gray-100 cursor-pointer ${
                selectedFundraiser?.id === f.id ? "bg-gray-100" : ""
              }`}
            >
              <td className="py-2">
                  <span
                      onClick={f.approval_status === "unapproved" ? undefined : () => navigate(`/fundraiser/${f.id}`)}
                      className={f.approval_status === "unapproved" 
                        ? "text-black cursor-not-allowed"
                        : "text-[#8B0000] hover:text-[#600000] cursor-pointer hover:underline transition-colors"
                      }
                  >
                      {f.title}
                  </span>
              </td>
              <td className="py-2">
                <span
                    className={
                    f.approval_status === "unapproved"
                        ? "text-yellow-600"
                        : f.status === "Completed"
                        ? "text-blue-600"
                        : "text-green-600"
                    }
                >
                    {f.approval_status === "unapproved"
                    ? "Unapproved"
                    : f.status === "Completed"
                    ? "Completed"
                    : "Active"}
                </span>
                </td>
              <td className="py-2 px-2">
                {f.goalType === "money" && f.goalMoney
                  ? `PHP ${f.goalMoney.toLocaleString()}`
                  : "-"}
              </td>
              <td className="py-2 px-2">{f.raised}</td>
              <td className="py-2 px-2">{f.donors}</td>
              <td className="py-2 px-2">
                {f.goalType === "date" && f.goalDate
                  ? f.goalDate.split("T")[0]
                  : "-"}
              </td>
              <td className="py-2 text-center text-gray-500">
                <div className="flex justify-center items-center gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onView(f);
                    }}
                    className="bg-white p-1 rounded hover:bg-gray-100"
                  >
                    <img
                      src={Eye}
                      alt="View Fundraiser"
                      className="w-[16px] h-[16px] cursor-pointer"
                    />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onEdit(f);
                    }}
                    className="bg-white p-1 rounded hover:bg-gray-100"
                  >
                    <img
                      src={Edit}
                      alt="Edit Fundraiser"
                      className="w-[16px] h-[16px] cursor-pointer"
                    />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="flex justify-start mt-4">
        <button
          onClick={() => navigate("/fundraiserform")}
          className="bg-[#911515] text-white text-sm px-4 py-2 rounded-lg hover:bg-red-800"
        >
          + Start New Fundraiser
        </button>
      </div>
    </section>
  );
};

export default FundraiserTable;
