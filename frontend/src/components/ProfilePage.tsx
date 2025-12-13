import IconButton from "../assets/Icon_Button.svg";
import { useAuth } from "../Auth/auth_lib/context/auth_context"
import Header from "./Header"
import { mapApiFundraiserToUI, type FundraiserUI } from "./User Dashboard/types";
import { useEffect, useState } from "react";
import { getMyFundraisers } from "../services/api";

function ProfilePage () {
    const { user } = useAuth()
    const [fundraisers, setFundraisers] = useState<FundraiserUI[]>([]);
    const [activeTab, setActiveTab] = useState("fundraisers")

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

    let statusColor;

    if (user?.status == "unverified") {
        statusColor = "text-red-500"
    } else {
        statusColor = "text-green-500"
    }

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

    const getInitial = (name: string) => {
        return name.charAt(0).toUpperCase();
    };

    if(user) {
        return(
            <>
            <Header user={user}/>
            <div className="p-5">
                <div className="mb-5">
                    <h1 className="font-bold text-4xl">USER PROFILE</h1>
                </div>
                <div className="pt-5 mx-5 lg:mx-20" >
                    <div className="p-5 border-b-2 border-gray-400 shadow-lg shadow-gray-300 rounded-3xl flex flex-col sm:flex-row mb-10">
                        <div className="mr-10 mb-5">
                            <div className=" h-45 w-45 bg-green-500 flex rounded-full">
                                <span className="m-auto text-center text-9xl text-white">{getInitial(user.name)}</span>
                            </div>
                        </div>
                        <div className="">
                            <div className="border-b-2 mb-3 border-red-800">
                                <h2 className="text-3xl">ALUMNI INFO</h2>
                            </div>
                            <div className="flex flex-wrap">
                                <div className="sm:mr-15">
                                    <p className="mb-3 text-lg text-black">NAME: <strong className="text-lg">{user.name}</strong></p>
                                    <p className="mb-3 text-lg text-black">EMAIL: <strong className="text-lg">{user.email}</strong></p>
                                    <p className="mb-3 text-lg text-black">STATUS: <strong className={`text-lg ${statusColor}`}>{user.status.toUpperCase()}</strong></p>
                                </div>
                                <div className="">
                                    <p className="mb-3 text-lg text-black">ID NUMBER: <strong className="text-lg">{user.id_num}</strong></p>
                                    <p className="mb-3 text-lg text-black">YEAR GRADUATED: <strong className="text-lg">{user.year_grad}</strong></p>
                                    <p className="mb-3 text-lg text-black">DATE CREATED: <strong className="text-lg">{user.date_created}</strong></p>
                                </div>
                            </div>
                        </div>
                    </div>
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

                    <div className="fundraiser-nav">
                        <button
                        className={`nav-tab ${activeTab === "fundraisers" ? "active" : ""}`}
                        onClick={() => setActiveTab("fundraisers")}
                        >
                        Fundraisers
                        </button>
                        <button
                        className={`nav-tab ${activeTab === "updates" ? "active" : ""}`}
                        onClick={() => setActiveTab("updates")}
                        >
                        Updates
                        </button>
                        <button
                        className={`nav-tab ${activeTab === "donations" ? "active" : ""}`}
                        onClick={() => setActiveTab("donations")}
                        >
                        Donations
                        </button>
                    </div>

                    {activeTab === "fundraisers" &&  (
                        user.status !== "unverified" ? (
<>
                        <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 mx-auto mb-8">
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

                            </tr>
                            </thead>
                            <tbody>
                            {fundraisers.map((f) => (
                                <tr
                                key={f.id}
                                className={`border-b hover:bg-gray-100 cursor-pointer`}
                                >
                                <td className="py-2 px-2">{f.title}</td>
                                <td className="py-2 px-2">{f.status}</td>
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
                                                <p className="text-base text-red-800">No Fundraisers allowed while unverified!</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                    ) 
                    )}

                    {activeTab === "updates" &&  (
                        user.status !== "unverified" ? 
                        (
                        <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 mx-auto mb-8">
                        </section>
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
                                                <p className="text-base text-red-800">No Updates allowed while unverified!</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                    ) 
                    )}

                    {activeTab === "donations" &&  (
                        user.status !== "unverified" ? 
                        (
                        <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 mx-auto mb-8">
                        </section>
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
                                                <p className="text-base text-red-800">No Donations currently</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                    ) 
                    )}

                    
                </div>
            </div>
                
            </>   
        )
    }
    
}

export default ProfilePage