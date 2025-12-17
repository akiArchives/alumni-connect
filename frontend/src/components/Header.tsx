import iitLogo from "../assets/alumni-logo-header.png";
import loginIcon from "../assets/login-icon.svg";
import logoutIcon from "../assets/logout-icon.svg";

import "./Header.css";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../Auth/auth_lib/context/auth_context";

function Header() {
  const { user } = useAuth()
  const { logout } = useAuth();
  const navigate = useNavigate();

  const getInitial = (name: string) => {
    return name.charAt(0).toUpperCase();
  };


  const handleLogout = async () => {
    await logout();
    navigate("/")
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
          {user?.status !== 'admin' && (
            <Link to={user ? "/fundraiserform" : "/login?redirect=/fundraiserform"} className="nav-link">
              Create Fundraiser
            </Link>
          )}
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

              <button
                className="login-button logout-button"
                onClick={handleLogout}
                aria-label="Logout"
                title="Logout"
              >
                <img src={logoutIcon} alt="Logout" className="logout-icon" />
              </button>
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
