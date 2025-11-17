import React, { useState, useEffect } from "react";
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

import Navbar from "../Header.tsx";
import ex from "../../assets/X.svg";
import check from "../../assets/Check.svg";
import {
  getAllUsers,
  getAllFundraisers,
  getAllDonations,
  getAdminStats,
  getFundraisersGraphData,
  getUsersGraphData,
  verifyUser,
  approveFundraiser,
  type UserAccount,
  type Donation,
  type AdminStats,
  type GraphDataPoint,
} from "../../services/api.ts";
import type { Fundraiser } from "../../types/fundraiser.ts";

const AdminDashboard: React.FC = () => {
  const [users, setUsers] = useState<UserAccount[]>([]);
  const [fundraisers, setFundraisers] = useState<Fundraiser[]>([]);
  const [donations, setDonations] = useState<Donation[]>([]);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [fundraisersGraph, setFundraisersGraph] = useState<GraphDataPoint[]>([]);
  const [usersGraph, setUsersGraph] = useState<GraphDataPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    try {
      setLoading(true);
      const [usersData, fundraisersData, donationsData, statsData, fundraisersGraphData, usersGraphData] = 
        await Promise.all([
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

  const handleVerifyUser = async (userId: string, currentStatus: boolean) => {
    try {
      await verifyUser(userId, !currentStatus);
      // Refresh users data
      const usersData = await getAllUsers();
      setUsers(usersData);
      // Refresh stats
      const statsData = await getAdminStats();
      setStats(statsData);
    } catch (err) {
      console.error("Error verifying user:", err);
      alert("Failed to update user verification status");
    }
  };

  const handleApproveFundraiser = async (fundraiserId: string, currentStatus: string) => {
    try {
      const newStatus = currentStatus === "approved" ? "unapproved" : "approved";
      await approveFundraiser(fundraiserId, newStatus);
      // Refresh fundraisers data
      const fundraisersData = await getAllFundraisers();
      setFundraisers(fundraisersData);
      // Refresh stats
      const statsData = await getAdminStats();
      setStats(statsData);
    } catch (err) {
      console.error("Error approving fundraiser:", err);
      alert("Failed to update fundraiser approval status");
    }
  };

  const statsCards = stats ? [
    { title: "Total Verified Users", value: stats.verified_users },
    { title: "Total Ongoing Fundraisers", value: stats.ongoing_fundraisers },
    { title: "Total Completed Fundraisers", value: stats.completed_fundraisers },
    { title: "Total Unverified Users", value: stats.unverified_users },
    { title: "Fundraisers Pending verification", value: stats.pending_fundraisers },
  ] : [];

  // Transform graph data for recharts
  const fundraisersGraphFormatted = fundraisersGraph.map(item => ({
    name: item.month,
    Completed: item.completed || 0,
    Pending: item.pending || 0,
  }));

  const usersGraphFormatted = usersGraph.map(item => ({
    name: item.month,
    Verified: item.verified || 0,
    Unverified: item.unverified || 0,
  }));

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-100">
        <Navbar />
        <main className="px-10 py-8 flex items-center justify-center">
          <div className="text-xl text-gray-600">Loading admin dashboard...</div>
        </main>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-100">
        <Navbar />
        <main className="px-10 py-8 flex items-center justify-center">
          <div className="text-xl text-red-600">{error}</div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-100">
      <Navbar />

      <main className="px-10 py-8 overflow-y-auto">
        {/* Admin Dashboard Heading */}
        <div className="w-[1511px] mx-auto mb-6">
          <h1 className="text-2xl font-bold text-[#8B0000]">Admin Dashboard</h1>
        </div>

        {/* Statistic Cards */}
        <div className="w-[1511px] mx-auto mb-8 grid grid-cols-5 gap-4">
          {statsCards.map((card, i) => (
            <div
              key={i}
              className="bg-white p-4 rounded-xl shadow border border-gray-200 text-center"
            >
              <h2 className="text-gray-600 text-sm mb-2">{card.title}</h2>
              <p className="text-3xl font-semibold text-gray-800">{card.value}</p>
            </div>
          ))}
        </div>

        {/* Graphs Section */}
        <section className="bg-white rounded-xl shadow border border-gray-200 p-4 mb-8 w-[1511px] mx-auto">
          <h2 className="font-semibold text-gray-700 mb-4">GRAPHS</h2>
          <div className="grid grid-cols-2 gap-4" style={{ height: "250px" }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={fundraisersGraphFormatted} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="Completed" fill="#C94C4C" />
                <Bar dataKey="Pending" fill="#E57373" />
              </BarChart>
            </ResponsiveContainer>

            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={usersGraphFormatted} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="Verified" fill="#C94C4C" />
                <Bar dataKey="Unverified" fill="#E57373" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* User Accounts Table */}
        <section className="bg-white rounded-xl shadow border border-gray-200 p-4 mb-8 w-[1511px] mx-auto">
          <h2 className="font-semibold text-gray-700 mb-4">USER ACCOUNTS</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse table-fixed text-center">
              <thead>
                <tr className="border-b">
                  <th className="py-2">User Name</th>
                  <th className="py-2">Status</th>
                  <th className="py-2">ID Number</th>
                  <th className="py-2">Email</th>
                  <th className="py-2">Fundraisers</th>
                  <th className="py-2">Year Graduated</th>
                  <th className="py-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.userid} className="border-b">
                    <td className="py-2">{u.first_name} {u.last_name}</td>
                    <td className="py-2">
                      <span className={u.verified ? "text-green-600" : "text-red-600"}>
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
                          className={`w-4 h-4 ${u.verified ? 'cursor-pointer hover:opacity-70' : 'opacity-30 cursor-not-allowed'}`}
                          onClick={() => u.verified && handleVerifyUser(u.userid, u.verified)}
                        />
                        <img 
                          src={check} 
                          alt="Verify" 
                          className={`w-4 h-4 ${!u.verified ? 'cursor-pointer hover:opacity-70' : 'opacity-30 cursor-not-allowed'}`}
                          onClick={() => !u.verified && handleVerifyUser(u.userid, u.verified)}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Fundraisers Table */}
        <section className="bg-white rounded-xl shadow border border-gray-200 p-4 mb-8 w-[1511px] mx-auto">
          <h2 className="font-semibold text-gray-700 mb-4">FUNDRAISERS</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse table-fixed text-center">
              <thead>
                <tr className="border-b">
                  <th className="py-2">Fundraisers</th>
                  <th className="py-2">Status</th>
                  <th className="py-2">Made by</th>
                  <th className="py-2">Raised</th>
                  <th className="py-2">Goal</th>
                  <th className="py-2">End Date</th>
                  <th className="py-2">Approval</th>
                </tr>
              </thead>
              <tbody>
                {fundraisers.map((f) => (
                  <tr key={f.fundraiser_id} className="border-b">
                    <td className="py-2">{f.title}</td>
                    <td className="py-2">
                      <span className={f.fundraiser_status === 'completed' ? "text-blue-600" : "text-green-600"}>
                        {f.fundraiser_status === 'completed' ? 'Completed' : 'Active'}
                      </span>
                    </td>
                    <td className="py-2">{f.organizer_name}</td>
                    <td className="py-2">₱{Number(f.money_raised || 0).toFixed(2)}</td>
                    <td className="py-2">₱{f.goal_money ? Number(f.goal_money).toFixed(2) : 'N/A'}</td>
                    <td className="py-2">
                      {f.goal_date ? new Date(f.goal_date).toLocaleDateString() : 'N/A'}
                    </td>
                    <td className="py-2 text-gray-500">
                      <div className="flex justify-center gap-2">
                        <img 
                          src={ex} 
                          alt="Unapprove" 
                          className={`w-4 h-4 ${f.approval_status === 'approved' ? 'cursor-pointer hover:opacity-70' : 'opacity-30 cursor-not-allowed'}`}
                          onClick={() => f.approval_status === 'approved' && handleApproveFundraiser(f.fundraiser_id, f.approval_status)}
                        />
                        <img 
                          src={check} 
                          alt="Approve" 
                          className={`w-4 h-4 ${f.approval_status === 'unapproved' ? 'cursor-pointer hover:opacity-70' : 'opacity-30 cursor-not-allowed'}`}
                          onClick={() => f.approval_status === 'unapproved' && handleApproveFundraiser(f.fundraiser_id, f.approval_status)}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Donation History Table */}
        <section className="bg-white rounded-xl shadow border border-gray-200 p-4 w-[1511px] mx-auto">
          <h2 className="font-semibold text-gray-700 mb-4">DONATION HISTORY</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse table-fixed text-center">
              <thead>
                <tr className="border-b">
                  <th className="py-2">Donor Name</th>
                  <th className="py-2">Fundraiser Donated To</th>
                  <th className="py-2">Amount Donated</th>
                  <th className="py-2">Date</th>
                  <th className="py-2">Anonymous</th>
                  <th className="py-2">Organization</th>
                </tr>
              </thead>
              <tbody>
                {donations.map((d) => (
                  <tr key={d.donor_id} className="border-b">
                    <td className="py-2">
                      {d.hide_name ? 'Anonymous' : `${d.first_name} ${d.last_name}`}
                    </td>
                    <td className="py-2">{d.fundraiser_title}</td>
                    <td className="py-2">
                      {d.hide_donation_amount ? 'Hidden' : `₱${Number(d.donated_amount || 0).toFixed(2)}`}
                    </td>
                    <td className="py-2">{new Date(d.donated_at).toLocaleDateString()}</td>
                    <td className="py-2">{d.hide_name ? 'Yes' : 'No'}</td>
                    <td className="py-2">{d.organization || 'N/A'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
};

export default AdminDashboard;
