import iitLogo from "../../assets/alumni-logo-header.png";
import logoutIcon from "../../assets/logout-icon.svg";

import "../Header.css";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../Auth/auth_lib/context/auth_context";

interface AdminHeaderProps {
  activeTab: "dashboard" | "users" | "fundraisers" | "donations";
  onTabChange: (
    tab: "dashboard" | "users" | "fundraisers" | "donations"
  ) => void;
}

function AdminHeader({ activeTab, onTabChange }: AdminHeaderProps) {
  const { user } = useAuth();
  const { logout } = useAuth();
  const navigate = useNavigate();

  const getInitial = (name: string) => {
    return name.charAt(0).toUpperCase();
  };

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <header className="header">
      <div className="content">
        <div className="logo-container">
          <Link to="/">
            <img className="logo-image" src={iitLogo} alt="IIT Logo" />
          </Link>
        </div>

        <nav className="nav-section">
          <button
            onClick={() => onTabChange("dashboard")}
            className="nav-link"
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              color: activeTab === "dashboard" ? "#ffffff" : "#E1E1E1",
              fontWeight: activeTab === "dashboard" ? "700" : "400",
            }}
          >
            Dashboard
          </button>
          <button
            onClick={() => onTabChange("users")}
            className="nav-link"
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              color: activeTab === "users" ? "#ffffff" : "#E1E1E1",
              fontWeight: activeTab === "users" ? "700" : "400",
            }}
          >
            Alumni Accounts
          </button>
          <button
            onClick={() => onTabChange("fundraisers")}
            className="nav-link"
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              color: activeTab === "fundraisers" ? "#ffffff" : "#E1E1E1",
              fontWeight: activeTab === "fundraisers" ? "700" : "400",
            }}
          >
            Fundraisers
          </button>
          <button
            onClick={() => onTabChange("donations")}
            className="nav-link"
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              color: activeTab === "donations" ? "#ffffff" : "#E1E1E1",
              fontWeight: activeTab === "donations" ? "700" : "400",
            }}
          >
            Donation History
          </button>
        </nav>

        <div className="Account">
          {user ? (
            <div className="profile-section">
              <Link to={"/userprofile"} className="profile-link">
                <div className="avatar-block">
                  <div className="avatar">
                    <span className="initials">{getInitial(user.name)}</span>
                  </div>
                  <div className="user-info">
                    <div className="user-name">{user.name}</div>
                    <div className="user-status">
                      {user.status.charAt(0).toUpperCase() +
                        user.status.slice(1)}
                    </div>
                  </div>
                </div>
              </Link>

              <button
                className="login-button logout-button"
                onClick={handleLogout}
                aria-label="Logout"
                title="Logout"
              >
                <img src={logoutIcon} alt="Logout" className="logout-icon" />
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}

export default AdminHeader;
