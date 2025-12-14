import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import LogIn from "./Auth/Login.tsx";
import SignUp from "./Auth/Signup.tsx";
import Success from "./Auth/Success.tsx";
import { createBrowserRouter, RouterProvider } from "react-router";
import ProtectedRoute from "./Auth/ProtectedRoute.tsx";
import { AuthProvider } from "./Auth/auth_lib/context/auth_context.tsx";
import Fail from "./Auth/Fail.tsx";
import HomePage from "./pages/HomePage.tsx";
import FormPage from "./pages/FormPage.tsx";
import UserDashboard from "./components/User Dashboard/UserDashboard.tsx";
import AdminDashboard from "./components/Admin_Dashboards/AdminDashboard.tsx";
import FundraisersPage from "./pages/FundraisersPage.tsx";
import FundraiserDetailPage from "./pages/FundraiserDetailPage.tsx";
import AdminSignUp from "./Auth/AdminSignup.tsx";
import { ToastProvider } from "./utils/toast_context.tsx";
import ProfilePage from "./components/Profile/ProfilePage.tsx";
import DonationFormPage from "./pages/DonationFormPage.tsx";
import DonationSuccess from "./pages/DonationSuccess.tsx";
import DonationFailure from "./pages/DonationFailure.tsx";


const router = createBrowserRouter([
  { path: "/", element: <HomePage /> },
  {
    path: "/fundraiserform",
    element: (
      <ProtectedRoute>
        <FormPage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/fundraiser/:id/donate",
    element: <DonationFormPage />,
  },
  {
    path: "/donation/success",
    element: <DonationSuccess />,
  },
  {
    path: "/donation/failure",
    element: <DonationFailure />,
  },
  {
    path: "/home",
    element: <HomePage />,
  },
  { path: "/userprofile", element: <ProfilePage /> },
  { path: "/fundraisers", element: <FundraisersPage /> },
  { path: "/fundraiser/:id", element: <FundraiserDetailPage /> },
  { path: "/login", element: <LogIn /> },
  { path: "/signup", element: <SignUp /> },
  { path: "/adminsignup", element: <AdminSignUp /> },
  {
    path: "/signup/success",
    element: (
      <ProtectedRoute>
        <Success />
      </ProtectedRoute>
    ),
  },
  { path: "/fail", element: <Fail /> },
  {
    path: "/UserDashboard",
    element: (
      <ProtectedRoute>
        <UserDashboard />
      </ProtectedRoute>
    ),
  },
  {
    path: "/admindashboard",
    element: (
      <ProtectedRoute>
        <AdminDashboard />
      </ProtectedRoute>
    ),
  },
]);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ToastProvider>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </ToastProvider>
  </StrictMode>
);
