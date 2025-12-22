import { useNavigate } from "react-router-dom";
import "./landingPage.css";

export const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="grid-background">
      <div className="landing-page-content">
        <img src="/mohab-logo-final.png" alt="mohab logo" />
        <button onClick={() => navigate("/auth")} className="btn"><span>start journal entry</span></button>
      </div>
    </div>
  );
};