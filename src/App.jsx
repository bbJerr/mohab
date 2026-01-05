import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "./config/firebase";
import AuthPage from "./components/auth/Auth";
import HomePage from "./components/homePage/HomePage";
import JournalPage from "./components/journalPage/JournalPage";
import DashboardPage from "./components/dashboard/Dashboard";
import ResourcesPage from "./components/resources/Resources";
import { LandingPage } from "./components/landingPage/LandingPage";
import { ThemeProvider } from "./context/ThemeContext";
import "./App.css";

import HabitSetup from "./components/auth/HabitSetup";
import LoadingGif from "./images/mohab-loading.gif";

const App = () => {
  const [isAuth, setIsAuth] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setIsAuth(true);
      } else {
        setIsAuth(false);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);



  if (loading) {
    return (
      <div className="loading-container">
        <img src={LoadingGif} alt="Loading..." className="loading-gif" />
      </div>
    );
  }
  return (
    <Router>
      <ThemeProvider>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route 
          path="/auth" 
          element={<AuthPage setIsAuth={setIsAuth} />} 
          />
          <Route path="/home" 
          element={isAuth ? <HomePage /> : <Navigate to="/auth" />} 
          />
          <Route path="/habit-setup"
          element={isAuth ? <HabitSetup /> : <Navigate to="/auth" />}
          />
          <Route path="/journal/:date" 
          element={isAuth ? <JournalPage /> : <Navigate to="/auth" />} 
          />
          <Route path="/dashboard" 
          element={isAuth ? <DashboardPage /> : <Navigate to="/auth" />} 
          />
          <Route path="/resources" 
          element={isAuth ? <ResourcesPage /> : <Navigate to="/auth" />} 
          />
        </Routes>
      </ThemeProvider>
    </Router>
  );
};

export default App;