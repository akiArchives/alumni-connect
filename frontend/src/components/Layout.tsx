// components/Layout.tsx
import React from "react";
import Header from "./Header";
import { useAuth } from "../Auth/auth_lib/context/auth_context";
interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { user, logout } = useAuth();
  function handleClick() {
    try {
      logout();
    } catch (err) {
      console.error(err);
    }
  }
  return (
    <>
      <div className="min-h-screen flex flex-col">
        <Header user={user} />
        <main className="grow">{children}</main>
        <div>
          {" "}
          <button className="home-button" onClick={handleClick}>
            {" "}
            Logout
          </button>
        </div>
        {/* can add a Footer component here later if needed */}
      </div>
    </>
  );
};

export default Layout;
