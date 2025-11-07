import React, { type JSX } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "./auth_lib/context/auth_context";

interface ProtectedRouteProps {
  children: JSX.Element;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { user, loading } = useAuth();

  // While checking user state, optionally show a loading state
  if (loading) return <p>Loading...</p>;

  // If no user, redirect to login
  if (!user) {
    console.log("No user found: " + user)
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;