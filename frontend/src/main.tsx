import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import LogIn from "./Auth/Login.tsx";
import SignUp from "./Auth/Signup.tsx";
import Success from "./Auth/Success.tsx";
import { createBrowserRouter, RouterProvider } from "react-router";
import ProtectedRoute from "./Auth/ProtectedRoute.tsx";
import { AuthProvider } from "./Auth/auth_lib/context/auth_context.tsx";
import Fail from "./Auth/404.tsx";
import HeroSection from "./components/HeroSection.tsx";
import HomePage from "./pages/HomePage.tsx";
import FormPage from "./pages/FormPage.tsx";
import UserDashboard from "./components/Dashboards/UserDashboard.tsx";
import AdminDashboard from "./components/Dashboards/AdminDashboard.tsx";

import FundraisersPage from "./pages/FundraisersPage.tsx";
const router = createBrowserRouter([
  { path: "/herosection", element: <HeroSection /> },

  {
    path: "/fundraiserform",
    element: (
      <ProtectedRoute>
        <FormPage />
      </ProtectedRoute>
    ),
  },

  {
    path: "/",
    element: <HomePage />,
  },
  { path: "/fundraisers", element: <FundraisersPage /> },
  { path: "/Home", element: <HomePage /> },
  { path: "/login", element: <LogIn /> },
  { path: "/signup", element: <SignUp /> },
  {
    path: "/signup/success",
    element: (
      <ProtectedRoute>
        <Success />
      </ProtectedRoute>
    ),
  },
  { path: "/fail", element: <Fail /> },
  { path: "/home", element: <HomePage />},
  { 
    path: "/UserDashboard", 
    element: (
      <ProtectedRoute>
        <UserDashboard />
      </ProtectedRoute>
    )
  },
  { 
    path: "/AdminDashboard", 
    element: (
      <ProtectedRoute>
        <AdminDashboard />
      </ProtectedRoute>
    )
  },
]);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  </StrictMode>
);
