import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { signOut } from 'firebase/auth';
import { auth } from '../../config/firebase';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { 
  faRightFromBracket, 
  faChartLine, 
  faBookOpen, 
  faSun, 
  faMoon, 
  faHome, 
  faAnglesRight, 
  faAnglesLeft
} from "@fortawesome/free-solid-svg-icons";
import { useTheme } from "../../context/ThemeContext";
import "./header.css";

const Header = ({ showLogout = true }) => {
  const { theme, toggleTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const location = useLocation();

  const handleLogout = async () => {
    try {
      await signOut(auth);
      window.location.assign("/auth");
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (isMobile) {
      document.documentElement.style.setProperty('--sidebar-width', '0px');
    } else {
      const width = isOpen ? '240px' : '80px';
      document.documentElement.style.setProperty('--sidebar-width', width);
    }
  }, [isOpen, isMobile]);

  useEffect(() => {
    return () => {
      document.documentElement.style.setProperty('--sidebar-width', '0px');
    };
  }, []);

  const navItems = [
    { path: "/home", icon: faHome, label: "Home" },
    { path: "/dashboard", icon: faChartLine, label: "Dashboard" },
    { path: "/resources", icon: faBookOpen, label: "Resources" },
  ];

  return (
    <>
      {!isMobile && (
        <nav className={`sidebar ${isOpen ? "open" : "closed"}`}>
          <div className="sidebar-header">
             <div className="logo-container">
               {isOpen && (
                 <Link to="/home">
                   <img src="/mohab-only.png" alt="mohab logo" className="sidebar-logo" />
                 </Link>
               )}
             </div>
             <button className="sidebar-toggle-btn" onClick={toggleSidebar} title={isOpen ? "Collapse" : "Expand"}>
               <FontAwesomeIcon icon={isOpen ? faAnglesLeft : faAnglesRight} />
             </button>
          </div>

          <div className="sidebar-content">
            <ul className="nav-list">
              {showLogout && navItems.map((item) => (
                <li key={item.path} className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}>
                  <Link to={item.path} className="nav-link">
                    <FontAwesomeIcon icon={item.icon} className="nav-icon" />
                    <span className="nav-text">{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="sidebar-footer">
            <div className="nav-item" onClick={toggleTheme} title="Toggle Theme">
              <div className="nav-link">
                <FontAwesomeIcon icon={theme === 'light' ? faMoon : faSun} className="nav-icon" />
                <span className="nav-text">{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>
              </div>
            </div>

            {showLogout && (
              <div className="nav-item" onClick={handleLogout} title="Logout">
                <div className="nav-link">
                  <FontAwesomeIcon icon={faRightFromBracket} className="nav-icon logout-icon" />
                  <span className="nav-text">Logout</span>
                </div>
              </div>
            )}
          </div>
        </nav>
      )}

      {isMobile && showLogout && (
        <nav className="bottom-bar">
          {navItems.map((item) => (
            <Link key={item.path} to={item.path} className={`bottom-nav-item ${location.pathname === item.path ? 'active' : ''}`}>
              <FontAwesomeIcon icon={item.icon} />
            </Link>
          ))}
          <div className="bottom-nav-item" onClick={toggleTheme}>
             <FontAwesomeIcon icon={theme === 'light' ? faMoon : faSun} />
          </div>
          <div className="bottom-nav-item" onClick={handleLogout}>
             <FontAwesomeIcon icon={faRightFromBracket} className="logout-icon" />
          </div>
        </nav>
      )}
    </>
  );
};

export default Header;
