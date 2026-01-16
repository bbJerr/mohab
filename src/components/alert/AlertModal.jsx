import React from "react";
import "./alert.css";

const AlertModal = ({ isOpen, onClose, message }) => {
  if (!isOpen) return null;

  return (
    <div className="alert-modal">
      <div className="alert-content">
        <h3>Notice</h3>
        <p>{message}</p>
        <button onClick={onClose} className="alert-close-btn">
          OK
        </button>
      </div>
    </div>
  );
};

export default AlertModal;
