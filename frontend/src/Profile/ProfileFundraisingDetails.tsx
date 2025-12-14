import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { mapApiFundraiserToUI, type FundraiserUI } from "../components/User Dashboard/types";
import { getMyFundraisers } from "../services/api";
import IconButton from "../assets/Icon_Button.svg";
import { useAuth } from "../Auth/auth_lib/context/auth_context";

export function ProfileFundraisingDetails(){
    const { user } = useAuth()
    const navigate = useNavigate()
    if (!user) return;
    const [fundraisers, setFundraisers] = useState<FundraiserUI[]>([]);
    
    useEffect(() => {
        const fetchFundraisers = async () => {
            try {
            const apiFundraisers = await getMyFundraisers();
            const mapped = apiFundraisers.map(mapApiFundraiserToUI);
            setFundraisers(mapped);
            } catch (err) {
            console.error("Failed to fetch fundraisers:", err);
            }
        };
        fetchFundraisers();
    }, []);

    const totalFundraisers = fundraisers.length;
    const activeCampaigns = fundraisers.filter(
        (f) => f.status === "Active"
    ).length;
    const completedCampaigns = fundraisers.filter(
        (f) => f.status === "Completed"
    ).length;
    const totalRaised = fundraisers.reduce(
        (sum, f) => sum + (f.moneyRaised || 0),
        0
    );

    return(
        <>
        <div className=" mx-auto mb-8 flex gap-[15px] mt-10">
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex-1">
                <h3 className="text-gray-600 text-sm">Total Fundraisers Started</h3>
                <p className="text-2xl font-semibold text-gray-900 mt-2">
                {totalFundraisers}
                </p>
            </div>
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex-1">
                <h3 className="text-gray-600 text-sm">Total Amount Raised</h3>
                <p className="text-2xl font-semibold text-gray-900 mt-2">
                PHP {totalRaised.toLocaleString()}
                </p>
            </div>
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex-1">
                <h3 className="text-gray-600 text-sm">Active Campaigns</h3>
                <p className="text-2xl font-semibold text-gray-900 mt-2">
                {activeCampaigns}
                </p>
            </div>
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex-1">
                <h3 className="text-gray-600 text-sm">Completed Campaigns</h3>
                <p className="text-2xl font-semibold text-gray-900 mt-2">
                {completedCampaigns}
                </p>
            </div>
        </div>
        {user.status == "verified" ? (
        <>
            <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 mx-auto mb-8">
                <div className="flex justify-between mb-4">
                    <h2 className="font-semibold text-gray-700 text-lg">Fundraisers</h2>
                    <Link to={"/userdashboard"} className="text-blue-700 underline text-sm hover:text-blue-900" >
                        See More at User Dashboard
                    </Link>
                </div>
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

                    </tr>
                    </thead>
                    <tbody>
                    {fundraisers.map((f) => (
                        <tr
                        key={f.id}
                        className={`border-b hover:bg-gray-100 cursor-pointer`}
                        >
                            <td className="py-2">
                                <span
                                    onClick={() => navigate(`/fundraiser/${f.id}`)}
                                    className="text-[#8B0000] hover:text-[#600000] cursor-pointer hover:underline transition-colors"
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
                        </tr>
                    ))}
                    </tbody>
                </table>
            </section>
        </>
        ) : (
            <div className=" w-full flex flex-col items-center justify-center py-5 px-4 sm:px-6 lg:px-8">
                <div className=" flex flex-col w-full bg-red-50 border border-red-200 rounded-lg p-6 mb-6">
                    <div className="">
                        <div className="flex flex-row justify-center">
                            {/* Alert Icon */}
                            <div className="w-fit flex flex-row">
                                <div className=" content-center">
                                    <div className="self-center">
                                        <img src={IconButton} alt="Alert" className="h-6 w-6 " />
                                    </div>
                                </div>
                                {/* Alert Message */}
                                <div className="ml-3 flex-1">
                                    <p className="text-base text-red-800">No Fundraisers allowed</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        )}     
        </>
        
    )
}