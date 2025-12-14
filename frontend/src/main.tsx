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
import HeroSection from "./components/HeroSection.tsx";
import HomePage from "./pages/HomePage.tsx";
import FormPage from "./pages/FormPage.tsx";
import UserDashboard from "./components/User Dashboard/UserDashboard.tsx";
import AdminDashboard from "./components/Admin_Dashboards/AdminDashboard.tsx";
import { QueryClientProvider, QueryClient } from "@tanstack/react-query";
import FundraisersPage from "./pages/FundraisersPage.tsx";
import FundraiserDetailPage from "./pages/FundraiserDetailPage.tsx";
import AdminSignUp from "./Auth/AdminSignup.tsx";
import { ToastProvider } from "./utils/toast_context.tsx";
import DonationFormPage from "./pages/DonationFormPage.tsx";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";

const queryClient = new QueryClient(); // Initializing query client
const router = createBrowserRouter([
  { path: "/", element: <HeroSection /> },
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
    path: "/home",
    element: <HomePage />,
  },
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
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <RouterProvider router={router} />
        </AuthProvider>
        <ReactQueryDevtools initialIsOpen={false} />
      </QueryClientProvider>
    </ToastProvider>
  </StrictMode>
);
