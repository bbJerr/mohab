import { Link } from "react-router-dom";
import { signOut } from 'firebase/auth';
import { auth } from '../../config/firebase';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faRightFromBracket } from "@fortawesome/free-solid-svg-icons";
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
  const logoLink = auth.currentUser ? "/home" : "/";
  return (
    <nav className="navbar" id="navbar">
      <div className="navbar-content flex">
        <Link to={logoLink}>
          <img src="/mohab-only.png" alt="bujo logo" />
        </Link>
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