import iitLogo from "../assets/iit-logo-stroke-II.webp";
import loginIcon from "../assets/login-icon.svg";
import "./Header.css";
import { useAuth } from "../Auth/auth_lib/context/auth_context";
import { Link, useNavigate } from "react-router-dom";

function Header() {
  const { user } = useAuth(); // get current user
  const navigate = useNavigate();

  const getInitial = (name: string) => name.charAt(0).toUpperCase();

  return (
    <header className="header">
      <div className="logo-container">
        <Link to="/home">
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
        <Link to="#about" className="nav-link">
          About
        </Link>
        <Link to="#contact" className="nav-link">
          Contact
        </Link>

        {user ? (
          <div className="profile-section">
            <Link to={user.is_admin ? "/admindashboard" : "/userdashboard"} className="profile-link">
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
          </div>
        ) : (
          <div className="auth-section">
            <Link to="/signup" className="signup-link">
              Sign up
            </Link>
            <button className="login-button" onClick={() => navigate("/login")}>
              <img src={loginIcon} alt="Login" className="login-icon" />
              <span className="login-text">Login</span>
            </button>
          </div>
        )}
      </nav>
    </header>
  );
}

export default Header;
