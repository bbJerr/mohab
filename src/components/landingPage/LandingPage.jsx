import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./landingPage.css";

export const LandingPage = () => {
  const navigate = useNavigate();

  useEffect(() => {
    document.documentElement.style.setProperty('--sidebar-width', '0px');
    return () => {
         document.documentElement.style.setProperty('--sidebar-width', '80px');
    }
  }, []);

  return (
    <div className="grid-background">
      <div className="landing-page-content">
        <img src="/mohab-logo-final.png" alt="mohab logo" />
        <button onClick={() => navigate("/auth")} className="btn"><span>start journal entry</span></button>
      </div>
    </div>
  );
};