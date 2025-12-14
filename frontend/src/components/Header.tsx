import iitLogo from "../assets/alumni-logo-header.png";
import loginIcon from "../assets/login-icon.svg";
import hamburgerIcon from "../assets/hamburger-icon.svg";
import closeIcon from "../assets/close-icon.svg";
import fundraiserIcon from "../assets/fundraiser-icon.svg";
import logoutIcon from "../assets/logout-icon.svg";
import profileIcon from "../assets/profile.png";

import "./Header.css";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../Auth/auth_lib/context/auth_context";
import { useState, useRef, useEffect } from "react";

function Header() {
  const { user } = useAuth()
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    if (menuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [menuOpen]);

  const getInitial = (name: string) => {
    return name.charAt(0).toUpperCase();
  };

  const handleCreateFundraiser = () => {
    navigate("/fundraiserform");
    setMenuOpen(false);
  };

  const handleUserProfile = () => {
    navigate("/userprofile");
    setMenuOpen(false);
  };

  const handleLogout = async () => {
    await logout();
    navigate("/")
    setMenuOpen(false);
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
          <Link to="/home" className="nav-link">
            Home
          </Link>
          <Link to="/fundraisers" className="nav-link">
            Fundraisers
          </Link>
          <Link to={user ? "/fundraiserform" : "/login?redirect=/fundraiserform"} className="nav-link">
            Create Fundraiser
          </Link>

        </nav>

        <div className="Account">
          {user ? (
            <div className="profile-section">
              <Link
                to={"/userprofile"}
                className="profile-link"
              >
                <div className="avatar-block">
                  <div className="avatar">
                    <span className="initials">{getInitial(user.name)}</span>
                  </div>
                  <div className="user-info">
                    <div className="user-name">{user.name}</div>
                    <div className="user-status">
                      {user.status.charAt(0).toUpperCase() + user.status.slice(1)}
                    </div>
                  </div>
                </div>
              </Link>

              <div className="menu-container" ref={menuRef}>
                <button
                  className="login-button hamburger-button"
                  onClick={() => setMenuOpen(!menuOpen)}
                  aria-label="Menu"
                  title="Menu"
                >
                  <img
                    src={menuOpen ? closeIcon : hamburgerIcon}
                    alt={menuOpen ? "Close" : "Menu"}
                    className={`hamburger-icon ${menuOpen ? "rotate-open" : ""}`}
                  />
                </button>

                {menuOpen && (
                  <div className="dropdown-menu">
                    <button
                      className="dropdown-item create-fundraiser-item"
                      onClick={handleUserProfile}
                    >
                      <img
                        src={profileIcon}
                        alt="Create"
                        className="dropdown-icon"
                      />
                      <span className="dropdown-item-text">
                        User Profile
                      </span>
                    </button>
                    <button
                      className="dropdown-item create-fundraiser-item"
                      onClick={handleCreateFundraiser}
                    >
                      <img
                        src={fundraiserIcon}
                        alt="Create"
                        className="dropdown-icon"
                      />
                      <span className="dropdown-item-text">
                        Create Fundraiser
                      </span>
                    </button>
                    <button
                      className="dropdown-item logout-item"
                      onClick={handleLogout}
                    >
                      <img
                        src={logoutIcon}
                        alt="Logout"
                        className="dropdown-icon"
                      />
                      <span className="dropdown-item-text">Logout</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="auth-section">
              <Link to="/signup" className="signup-link">
                Sign up
              </Link>
              <Link to="/login" className="login-button login-link">
                <img src={loginIcon} alt="Login" className="login-icon" />
                <span className="login-text">Login</span>
              </Link>
            </div>
          )}
        </div>

      </div>
    </header>
  );
}

export default Header;
