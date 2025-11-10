import React, { type JSX } from "react";
import { useAuth } from "../Auth/auth_lib/context/auth_context";

interface SemiProtectedRouteProps {
  children: JSX.Element;
}

const SemiProtectedRoute: React.FC<SemiProtectedRouteProps> = ({
  children,
}) => {
  const { loading } = useAuth();

  // While checking user state, optionally show a loading state
  if (loading) return <p>Loading...</p>;

  return children;
};

export default SemiProtectedRoute;
