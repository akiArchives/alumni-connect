import iitLogo from "../../assets/alumni-logo-header.png";
import hamburgerIcon from "../../assets/hamburger-icon.svg";
import closeIcon from "../../assets/close-icon.svg";
import logoutIcon from "../../assets/logout-icon.svg";
import profileIcon from "../../assets/profile.png";

import "../Header.css";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../Auth/auth_lib/context/auth_context";
import { useState, useRef, useEffect } from "react";

interface AdminHeaderProps {
  activeTab: 'dashboard' | 'users' | 'fundraisers' | 'donations';
  onTabChange: (tab: 'dashboard' | 'users' | 'fundraisers' | 'donations') => void;
}

function AdminHeader({ activeTab, onTabChange }: AdminHeaderProps) {
  const { user } = useAuth();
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

  const handleUserProfile = () => {
    navigate("/userprofile");
    setMenuOpen(false);
  };

  const handleLogout = async () => {
    await logout();
    navigate("/");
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
          <button
            onClick={() => onTabChange('dashboard')}
            className="nav-link"
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: activeTab === 'dashboard' ? '#ffffff' : '#E1E1E1',
              fontWeight: activeTab === 'dashboard' ? '700' : '400'
            }}
          >
            Dashboard
          </button>
          <button
            onClick={() => onTabChange('users')}
            className="nav-link"
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: activeTab === 'users' ? '#ffffff' : '#E1E1E1',
              fontWeight: activeTab === 'users' ? '700' : '400'
            }}
          >
            Alumni Accounts
          </button>
          <button
            onClick={() => onTabChange('fundraisers')}
            className="nav-link"
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: activeTab === 'fundraisers' ? '#ffffff' : '#E1E1E1',
              fontWeight: activeTab === 'fundraisers' ? '700' : '400'
            }}
          >
            Fundraisers
          </button>
          <button
            onClick={() => onTabChange('donations')}
            className="nav-link"
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: activeTab === 'donations' ? '#ffffff' : '#E1E1E1',
              fontWeight: activeTab === 'donations' ? '700' : '400'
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
                        alt="Profile"
                        className="dropdown-icon"
                      />
                      <span className="dropdown-item-text">User Profile</span>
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
          ) : null}
        </div>
      </div>
    </header>
  );
}

export default AdminHeader;
