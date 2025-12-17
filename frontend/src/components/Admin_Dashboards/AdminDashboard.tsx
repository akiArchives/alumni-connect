import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import AdminHeader from "./AdminHeader.tsx";
import ex from "../../assets/X.svg";
import check from "../../assets/Check.svg";
import {
  getAllUsers,
  getAllFundraisers,
  getAllDonations,
  getAdminStats,
  getFundraisersGraphData,
  getUsersGraphData,
  type UserAccount,
  type Donation,
  type AdminStats,
  type GraphDataPoint,
} from "../../services/api.ts";
import type { Fundraiser } from "../../types/fundraiser.ts";
import Verify_alumni_modal from "./verify-alumni.tsx";
import Approve_fundraiser_modal from "./verify-fundraiser.tsx";
import { useToast } from "../../utils/toast_context.tsx";

const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState<UserAccount[]>([]);
  const [fundraisers, setFundraisers] = useState<Fundraiser[]>([]);
  const [donations, setDonations] = useState<Donation[]>([]);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [fundraisersGraph, setFundraisersGraph] = useState<GraphDataPoint[]>(
    []
  );
  const [usersGraph, setUsersGraph] = useState<GraphDataPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showOnlyApproved, setShowOnlyApproved] = useState(false);

  // Pagination states
  const [usersPage, setUsersPage] = useState(1);
  const [fundraisersPage, setFundraisersPage] = useState(1);
  const [donationsPage, setDonationsPage] = useState(1);
  const itemsPerPage = 10;

  // Sorting states
  const [usersSortField, setUsersSortField] = useState<
    keyof UserAccount | null
  >(null);
  const [usersSortDirection, setUsersSortDirection] = useState<"asc" | "desc">(
    "asc"
  );

  const { showToast } = useToast();

  // Reset fundraisers page when filter changes
  const handleFilterChange = (checked: boolean) => {
    setShowOnlyApproved(checked);
    setFundraisersPage(1);
  };

  const [fundraisersSortField, setFundraisersSortField] = useState<
    keyof Fundraiser | null
  >(null);
  const [fundraisersSortDirection, setFundraisersSortDirection] = useState<
    "asc" | "desc"
  >("asc");
  const [donationsSortField, setDonationsSortField] = useState<
    keyof Donation | null
  >(null);
  const [donationsSortDirection, setDonationsSortDirection] = useState<
    "asc" | "desc"
  >("asc");

  // Tab state for table navigation
  const [activeTab, setActiveTab] = useState<
    "dashboard" | "users" | "fundraisers" | "donations"
  >("dashboard");

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    try {
      setLoading(true);
      const [
        usersData,
        fundraisersData,
        donationsData,
        statsData,
        fundraisersGraphData,
        usersGraphData,
      ] = await Promise.all([
        getAllUsers(),
        getAllFundraisers(),
        getAllDonations(),
        getAdminStats(),
        getFundraisersGraphData(),
        getUsersGraphData(),
      ]);

      setUsers(usersData);
      setFundraisers(fundraisersData);
      setDonations(donationsData);
      setStats(statsData);
      setFundraisersGraph(fundraisersGraphData);
      setUsersGraph(usersGraphData);
      setError(null);
    } catch (err) {
      console.error("Error fetching admin data:", err);
      setError("Failed to load admin dashboard data");
    } finally {
      setLoading(false);
    }
  };

  const RefreshUserTable = async () => {
    try {
      // Refresh users data
      const usersData = await getAllUsers();
      setUsers(usersData);
      // Refresh stats
      const statsData = await getAdminStats();
      setStats(statsData);
    } catch (err) {
      console.error("Error verifying user:", err);
      showToast("danger", "Failed to update user verification status");
    }
  };

  const RefreshFundraiserTable = async () => {
    try {
      // Refresh fundraisers data
      const fundraisersData = await getAllFundraisers();
      setFundraisers(fundraisersData);
      // Refresh stats
      const statsData = await getAdminStats();
      setStats(statsData);
    } catch (err) {
      console.error("Error refreshing fundraiser table:", err);
      showToast("danger", "Failed to refresh fundraiser data");
    }
  };

  // Sorting function
  const sortData = <T,>(
    data: T[],
    field: keyof T | null,
    direction: "asc" | "desc"
  ): T[] => {
    if (!field) return data;

    return [...data].sort((a, b) => {
      const aVal = a[field];
      const bVal = b[field];

      if (aVal === null || aVal === undefined) return 1;
      if (bVal === null || bVal === undefined) return -1;

      if (typeof aVal === "string" && typeof bVal === "string") {
        return direction === "asc"
          ? aVal.localeCompare(bVal)
          : bVal.localeCompare(aVal);
      }

      if (typeof aVal === "number" && typeof bVal === "number") {
        return direction === "asc" ? aVal - bVal : bVal - aVal;
      }

      return 0;
    });
  };

  // Handle sort
  const handleSort = (
    table: "users" | "fundraisers" | "donations",
    field: string
  ) => {
    if (table === "users") {
      const newDirection =
        usersSortField === field && usersSortDirection === "asc"
          ? "desc"
          : "asc";
      setUsersSortField(field as keyof UserAccount);
      setUsersSortDirection(newDirection);
    } else if (table === "fundraisers") {
      const newDirection =
        fundraisersSortField === field && fundraisersSortDirection === "asc"
          ? "desc"
          : "asc";
      setFundraisersSortField(field as keyof Fundraiser);
      setFundraisersSortDirection(newDirection);
    } else if (table === "donations") {
      const newDirection =
        donationsSortField === field && donationsSortDirection === "asc"
          ? "desc"
          : "asc";
      setDonationsSortField(field as keyof Donation);
      setDonationsSortDirection(newDirection);
    }
  };

  // Get paginated data
  const paginateData = <T,>(data: T[], page: number): T[] => {
    const startIndex = (page - 1) * itemsPerPage;
    return data.slice(startIndex, startIndex + itemsPerPage);
  };

  // Sorted and paginated data
  const sortedUsers = sortData(users, usersSortField, usersSortDirection);
  const paginatedUsers = paginateData(sortedUsers, usersPage);
  const usersTotalPages = Math.ceil(sortedUsers.length / itemsPerPage);

  const filteredFundraisers = fundraisers.filter(
    (f) => !showOnlyApproved || f.approval_status === "approved"
  );
  const sortedFundraisers = sortData(
    filteredFundraisers,
    fundraisersSortField,
    fundraisersSortDirection
  );
  const paginatedFundraisers = paginateData(sortedFundraisers, fundraisersPage);
  const fundraisersTotalPages = Math.ceil(
    sortedFundraisers.length / itemsPerPage
  );

  const sortedDonations = sortData(
    donations,
    donationsSortField,
    donationsSortDirection
  );
  const paginatedDonations = paginateData(sortedDonations, donationsPage);
  const donationsTotalPages = Math.ceil(sortedDonations.length / itemsPerPage);

  // Pagination component
  const Pagination: React.FC<{
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
  }> = ({ currentPage, totalPages, onPageChange }) => (
    <div className="flex justify-center items-center gap-2 mt-4">
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Previous
      </button>
      <span className="text-sm text-gray-600">
        Page {currentPage} of {totalPages}
      </span>
      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Next
      </button>
    </div>
  );

  // Sort indicator
  const SortIndicator: React.FC<{
    field: string;
    activeField: string | null;
    direction: "asc" | "desc";
  }> = ({ field, activeField, direction }) => {
    if (activeField !== field)
      return <span className="ml-1 text-gray-400">↕</span>;
    return <span className="ml-1">{direction === "asc" ? "↑" : "↓"}</span>;
  };

  const statsCards = stats
    ? [
        { title: "Total Verified Users", value: stats.verified_users },
        {
          title: "Total Ongoing Fundraisers",
          value: stats.ongoing_fundraisers,
        },
        {
          title: "Total Completed Fundraisers",
          value: stats.completed_fundraisers,
        },
        { title: "Total Unverified Users", value: stats.unverified_users },
        {
          title: "Fundraisers Pending verification",
          value: stats.pending_fundraisers,
        },
      ]
    : [];

  // Transform graph data for recharts
  const fundraisersGraphFormatted = fundraisersGraph.map((item) => ({
    name: item.month,
    Completed: item.completed || 0,
    Pending: item.pending || 0,
  }));

  const usersGraphFormatted = usersGraph.map((item) => ({
    name: item.month,
    Verified: item.verified || 0,
    Unverified: item.unverified || 0,
  }));

  const [verifyAlumniModalOpen, setVerifyAlumniModalOpen] = useState(false);
  const [verifyingUser, setVerifyingUser] = useState<string>("");
  const [verifiedUser, setVerifiedUser] = useState(false);

  const [approveFundraiserModalOpen, setApproveFundraiserModalOpen] =
    useState(false);
  const [approvingFundraiser, setApprovingFundraiser] = useState<string>("");
  const [fundraiserApprovalStatus, setFundraiserApprovalStatus] =
    useState<string>("");

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-100">
        <AdminHeader activeTab={activeTab} onTabChange={setActiveTab} />
        <main className="px-10 py-8 flex items-center justify-center">
          <div className="text-xl text-gray-600">
            Loading admin dashboard...
          </div>
        </main>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-100">
        <AdminHeader activeTab={activeTab} onTabChange={setActiveTab} />
        <main className="px-10 py-8 flex items-center justify-center">
          <div className="text-xl text-red-600">{error}</div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-100">
      <AdminHeader activeTab={activeTab} onTabChange={setActiveTab} />

      <main className="px-4 sm:px-6 md:px-10 py-8 overflow-y-auto">
        {/* Dashboard Tab - Stats and Graphs */}
        {activeTab === "dashboard" && (
          <>
            {/* Statistic Cards */}
            <div className="max-w-[1511px] mx-auto mb-8 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {statsCards.map((card, i) => (
                <div
                  key={i}
                  className="bg-white p-4 rounded-xl shadow border border-gray-200 text-center"
                >
                  <h2 className="text-gray-600 text-sm mb-2">{card.title}</h2>
                  <p className="text-3xl font-semibold text-gray-800">
                    {card.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Graphs Section */}
            <section className="bg-white rounded-xl shadow border border-gray-200 p-4 mb-8 max-w-[1511px] mx-auto">
              <h2 className="font-semibold text-gray-700 mb-4">GRAPHS</h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div>
                  <h3 className="text-sm font-medium text-gray-600 mb-2 text-center">
                    Fundraisers
                  </h3>
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={fundraisersGraphFormatted}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="Completed" fill="#2FAC2F" />
                      <Bar dataKey="Pending" fill="#FFA500" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div>
                  <h3 className="text-sm font-medium text-gray-600 mb-2 text-center">
                    Users
                  </h3>
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={usersGraphFormatted}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="Verified" fill="#2FAC2F" />
                      <Bar dataKey="Unverified" fill="#FFA500" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </section>
          </>
        )}

        {/* User Accounts Table */}
        {activeTab === "users" && (
          <section className="bg-white rounded-xl shadow border border-gray-200 p-4 mb-8 max-w-[1511px] mx-auto">
            <h2 className="font-semibold text-gray-700 mb-4">USER ACCOUNTS</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse table-fixed text-center">
                <thead>
                  <tr className="border-b">
                    <th
                      className="py-2 cursor-pointer hover:bg-gray-50"
                      onClick={() => handleSort("users", "first_name")}
                    >
                      User Name
                      <SortIndicator
                        field="first_name"
                        activeField={usersSortField}
                        direction={usersSortDirection}
                      />
                    </th>
                    <th
                      className="py-2 cursor-pointer hover:bg-gray-50"
                      onClick={() => handleSort("users", "verified")}
                    >
                      Status
                      <SortIndicator
                        field="verified"
                        activeField={usersSortField}
                        direction={usersSortDirection}
                      />
                    </th>
                    <th
                      className="py-2 cursor-pointer hover:bg-gray-50"
                      onClick={() => handleSort("users", "id_num")}
                    >
                      ID Number
                      <SortIndicator
                        field="id_num"
                        activeField={usersSortField}
                        direction={usersSortDirection}
                      />
                    </th>
                    <th
                      className="py-2 cursor-pointer hover:bg-gray-50"
                      onClick={() => handleSort("users", "email")}
                    >
                      Email
                      <SortIndicator
                        field="email"
                        activeField={usersSortField}
                        direction={usersSortDirection}
                      />
                    </th>
                    <th
                      className="py-2 cursor-pointer hover:bg-gray-50"
                      onClick={() => handleSort("users", "fundraiser_count")}
                    >
                      Fundraisers
                      <SortIndicator
                        field="fundraiser_count"
                        activeField={usersSortField}
                        direction={usersSortDirection}
                      />
                    </th>
                    <th
                      className="py-2 cursor-pointer hover:bg-gray-50"
                      onClick={() => handleSort("users", "year_grad")}
                    >
                      Year Graduated
                      <SortIndicator
                        field="year_grad"
                        activeField={usersSortField}
                        direction={usersSortDirection}
                      />
                    </th>
                    <th className="py-2">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedUsers.map((u) => (
                    <tr key={u.userid} className="border-b">
                      <td className="py-2">
                        {u.first_name} {u.last_name}
                      </td>
                      <td className="py-2">
                        <span
                          className={
                            u.verified ? "text-green-600" : "text-red-600"
                          }
                        >
                          {u.verified ? "Verified" : "Unverified"}
                        </span>
                      </td>
                      <td className="py-2">{u.id_num}</td>
                      <td className="py-2">{u.email}</td>
                      <td className="py-2">{u.fundraiser_count}</td>
                      <td className="py-2">{u.year_grad}</td>
                      <td className="py-2 text-gray-500">
                        <div className="flex justify-center gap-2">
                          <img
                            src={ex}
                            alt="Unverify"
                            className={`w-4 h-4 ${
                              u.verified
                                ? "cursor-pointer hover:opacity-70"
                                : "opacity-30 cursor-not-allowed"
                            }`}
                            onClick={() => {
                              setVerifyingUser(u.userid);
                              setVerifiedUser(u.verified);
                              setVerifyAlumniModalOpen(true);
                            }}
                          />
                          <img
                            src={check}
                            alt="Verify"
                            className={`w-4 h-4 ${
                              !u.verified
                                ? "cursor-pointer hover:opacity-70"
                                : "opacity-30 cursor-not-allowed"
                            }`}
                            onClick={() => {
                              setVerifyingUser(u.userid);
                              setVerifiedUser(u.verified);
                              setVerifyAlumniModalOpen(true);
                            }}
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination
              currentPage={usersPage}
              totalPages={usersTotalPages}
              onPageChange={setUsersPage}
            />
            <Verify_alumni_modal
              isOpen={verifyAlumniModalOpen}
              onClose={() => {
                setVerifyAlumniModalOpen(false);
                RefreshUserTable();
              }}
              userId={verifyingUser}
              verifiedUser={verifiedUser}
            />
          </section>
        )}

        {/* Fundraisers Table */}
        {activeTab === "fundraisers" && (
          <section className="bg-white rounded-xl shadow border border-gray-200 p-4 mb-8 max-w-[1511px] mx-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-semibold text-gray-700">FUNDRAISERS</h2>
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 text-sm text-gray-700">
                  <input
                    type="checkbox"
                    checked={showOnlyApproved}
                    onChange={(e) => handleFilterChange(e.target.checked)}
                    className="w-4 h-4 cursor-pointer"
                  />
                  Show only approved fundraisers
                </label>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse table-fixed text-center">
                <thead>
                  <tr className="border-b">
                    <th
                      className="py-2 cursor-p ointer hover:bg-gray-50"
                      onClick={() => handleSort("fundraisers", "title")}
                    >
                      Fundraisers
                      <SortIndicator
                        field="title"
                        activeField={fundraisersSortField}
                        direction={fundraisersSortDirection}
                      />
                    </th>
                    <th
                      className="py-2 cursor-pointer hover:bg-gray-50"
                      onClick={() =>
                        handleSort("fundraisers", "fundraiser_status")
                      }
                    >
                      Status
                      <SortIndicator
                        field="fundraiser_status"
                        activeField={fundraisersSortField}
                        direction={fundraisersSortDirection}
                      />
                    </th>
                    <th
                      className="py-2 cursor-pointer hover:bg-gray-50"
                      onClick={() =>
                        handleSort("fundraisers", "organizer_name")
                      }
                    >
                      Made by
                      <SortIndicator
                        field="organizer_name"
                        activeField={fundraisersSortField}
                        direction={fundraisersSortDirection}
                      />
                    </th>
                    <th
                      className="py-2 cursor-pointer hover:bg-gray-50"
                      onClick={() => handleSort("fundraisers", "money_raised")}
                    >
                      Raised
                      <SortIndicator
                        field="money_raised"
                        activeField={fundraisersSortField}
                        direction={fundraisersSortDirection}
                      />
                    </th>
                    <th
                      className="py-2 cursor-pointer hover:bg-gray-50"
                      onClick={() => handleSort("fundraisers", "goal_money")}
                    >
                      Goal
                      <SortIndicator
                        field="goal_money"
                        activeField={fundraisersSortField}
                        direction={fundraisersSortDirection}
                      />
                    </th>
                    <th
                      className="py-2 cursor-pointer hover:bg-gray-50"
                      onClick={() => handleSort("fundraisers", "goal_date")}
                    >
                      End Date
                      <SortIndicator
                        field="goal_date"
                        activeField={fundraisersSortField}
                        direction={fundraisersSortDirection}
                      />
                    </th>
                    <th className="py-2">Approval</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedFundraisers.map((f) => (
                    <tr key={f.fundraiser_id} className="border-b">
                      <td className="py-2">
                        <span
                          onClick={() =>
                            navigate(`/fundraiser/${f.fundraiser_id}`)
                          }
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
                              : f.fundraiser_status === "completed"
                              ? "text-blue-600"
                              : "text-green-600"
                          }
                        >
                          {f.approval_status === "unapproved"
                            ? "Unapproved"
                            : f.fundraiser_status === "completed"
                            ? "Completed"
                            : "Active"}
                        </span>
                      </td>
                      <td className="py-2">{f.organizer_name}</td>
                      <td className="py-2">
                        ₱{Number(f.money_raised || 0).toFixed(2)}
                      </td>
                      <td className="py-2">
                        ₱
                        {f.goal_money ? Number(f.goal_money).toFixed(2) : "N/A"}
                      </td>
                      <td className="py-2">
                        {f.goal_date
                          ? new Date(f.goal_date).toLocaleDateString()
                          : "N/A"}
                      </td>
                      <td className="py-2 text-gray-500">
                        <div className="flex justify-center gap-2">
                          <img
                            src={check}
                            alt="Approve"
                            className={`w-4 h-4 ${
                              f.approval_status === "unapproved"
                                ? "cursor-pointer hover:opacity-70"
                                : "opacity-30 cursor-not-allowed"
                            }`}
                            onClick={() => {
                              setApprovingFundraiser(f.fundraiser_id);
                              setFundraiserApprovalStatus(f.approval_status);
                              setApproveFundraiserModalOpen(true);
                            }}
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination
              currentPage={fundraisersPage}
              totalPages={fundraisersTotalPages}
              onPageChange={setFundraisersPage}
            />
            <Approve_fundraiser_modal
              isOpen={approveFundraiserModalOpen}
              onClose={() => {
                setApproveFundraiserModalOpen(false);
                RefreshFundraiserTable();
              }}
              fundraiserId={approvingFundraiser}
              approvalStatus={fundraiserApprovalStatus}
            />
          </section>
        )}

        {/* Donation History Table */}
        {activeTab === "donations" && (
          <section className="bg-white rounded-xl shadow border border-gray-200 p-4 max-w-[1511px] mx-auto">
            <h2 className="font-semibold text-gray-700 mb-4">
              DONATION HISTORY
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse table-fixed text-center">
                <thead>
                  <tr className="border-b">
                    <th
                      className="py-2 cursor-pointer hover:bg-gray-50"
                      onClick={() => handleSort("donations", "first_name")}
                    >
                      Donor Name
                      <SortIndicator
                        field="first_name"
                        activeField={donationsSortField}
                        direction={donationsSortDirection}
                      />
                    </th>
                    <th
                      className="py-2 cursor-pointer hover:bg-gray-50"
                      onClick={() =>
                        handleSort("donations", "fundraiser_title")
                      }
                    >
                      Fundraiser Donated To
                      <SortIndicator
                        field="fundraiser_title"
                        activeField={donationsSortField}
                        direction={donationsSortDirection}
                      />
                    </th>
                    <th
                      className="py-2 cursor-pointer hover:bg-gray-50"
                      onClick={() => handleSort("donations", "amount")}
                    >
                      Amount Donated
                      <SortIndicator
                        field="amount"
                        activeField={donationsSortField}
                        direction={donationsSortDirection}
                      />
                    </th>
                    <th
                      className="py-2 cursor-pointer hover:bg-gray-50"
                      onClick={() => handleSort("donations", "created_at")}
                    >
                      Date
                      <SortIndicator
                        field="created_at"
                        activeField={donationsSortField}
                        direction={donationsSortDirection}
                      />
                    </th>
                    <th className="py-2">Anonymous</th>
                    <th className="py-2">Hide Amount</th>
                    <th className="py-2">Organization</th>
                    <th className="py-2">Reference Number</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedDonations.map((d) => (
                    <tr key={d.donation_id} className="border-b">
                      <td className="py-2">
                        {`${d.first_name} ${d.last_name}`}
                      </td>
                      <td className="py-2">{d.fundraiser_title}</td>
                      <td className="py-2">
                        {`₱${Number(d.amount || 0).toFixed(2)}`}
                      </td>
                      <td className="py-2">
                        {new Date(d.created_at).toLocaleString("en-US", {
                          month: "2-digit",
                          day: "2-digit",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                          second: "2-digit",
                        })}
                      </td>
                      <td className="py-2">{d.is_anonymous ? "Yes" : "No"}</td>
                      <td className="py-2">{d.hide_amount ? "Yes" : "No"}</td>
                      <td className="py-2">{d.organization || "N/A"}</td>
                      <td className="py-2 font-mono text-xs">
                        {(d as Donation & { paymaya_reference_number?: string })
                          .paymaya_reference_number || "N/A"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination
              currentPage={donationsPage}
              totalPages={donationsTotalPages}
              onPageChange={setDonationsPage}
            />
          </section>
        )}
      </main>
    </div>
  );
};

export default AdminDashboard;
