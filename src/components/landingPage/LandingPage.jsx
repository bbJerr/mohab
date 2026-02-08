import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./landingPage.css";

export const LandingPage = () => {
  const navigate = useNavigate();

  useEffect(() => {
    document.documentElement.style.setProperty('--sidebar-width', '0px');
    const originalPaddingBottom = document.body.style.paddingBottom;
    document.body.style.paddingBottom = '0px';
    return () => {
         document.documentElement.style.setProperty('--sidebar-width', '80px');
         document.body.style.paddingBottom = originalPaddingBottom;
    }
  }, []);

  return (
    <div className="grid-background">
      <div className="landing-page-content">
        <img src="/mohab-logo-final.png" alt="mohab logo" />
        <button onClick={() => navigate("/auth")} className="btn"><span>start your journey</span></button>
      </div>
    </div>
  );
};