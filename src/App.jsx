import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "./config/firebase";
import AuthPage from "./components/auth/Auth";
import HomePage from "./components/homePage/HomePage";
import JournalPage from "./components/journalPage/JournalPage";
import { LandingPage } from "./components/landingPage/LandingPage";
import "./App.css";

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
        <div className="spinner"></div>
      </div>
    );
  }
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route 
        path="/auth" 
        element={<AuthPage setIsAuth={setIsAuth} />} 
        />
        <Route path="/home" 
        element={isAuth ? <HomePage /> : <Navigate to="/auth" />} 
        />
        <Route path="/journal/:date" 
        element={isAuth ? <JournalPage /> : <Navigate to="/auth" />} 
        />
      </Routes>
    </Router>
  );
};

export default App;