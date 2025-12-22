import { Link } from "react-router-dom";
import { signOut } from 'firebase/auth';
import { auth } from '../../config/firebase';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faRightFromBracket, faChartLine, faBookOpen, faSun, faMoon } from "@fortawesome/free-solid-svg-icons";
import { useTheme } from "../../context/ThemeContext";
import "./header.css";

const handleLogout = async () => {
  try {
    await signOut(auth);
    window.location.assign("/auth");
  } catch (error) {
    console.error("Error signing out:", error);
  }
};

const Header = ({ showLogout = true }) => {
  const { theme, toggleTheme } = useTheme();
  const logoLink = auth.currentUser ? "/home" : "/";
  
  return (
    <nav className="navbar" id="navbar">
      <div className="navbar-left">
        {showLogout && (
          <>
            <Link to="/dashboard" className="nav-icon-link">
              <FontAwesomeIcon icon={faChartLine} title="Dashboard" />
            </Link>
            <Link to="/resources" className="nav-icon-link">
              <FontAwesomeIcon icon={faBookOpen} title="Resources" />
            </Link>
          </>
        )}
      </div>

      <div className="navbar-content">
        <Link to={logoLink}>
          <img src="/mohab-only.png" alt="bujo logo" />
        </Link>
      </div>

      <div className="navbar-right">
        {/* Always allow theme toggle, but layout might differ if not logged in */}
        <div className="theme-toggle nav-icon-link" onClick={toggleTheme} title="Toggle Theme">
          <FontAwesomeIcon icon={theme === 'light' ? faMoon : faSun} />
        </div>

        {showLogout && (
          <FontAwesomeIcon
            icon={faRightFromBracket}
            className="logout-icon"
            onClick={handleLogout}
            title="Logout"
          />
        )}
      </div>
    </nav>
  );
};

export default Header;
