import React from "react";
import "./newEntry.css";

const NewEntry = ({ isOpen, onClose, onSave }) => {
  const [journalEntry, setJournalEntry] = React.useState("");

  const handleSave = () => {
    onSave(journalEntry);
    setJournalEntry(""); // Clear input
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h2>Create Journal Entry</h2>
        <input
          value={journalEntry}
          onChange={(e) => setJournalEntry(e.target.value)}
          placeholder="Write your journal entry here..."
          maxLength={60}
        />
        <div style={{fontSize: '0.8rem', textAlign: 'right', marginTop: '4px', color: '#888'}}>
            {journalEntry.length}/60
        </div>
        <div className="buttons">
          <button onClick={handleSave}>Add</button>
          <button onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  );
};

export default NewEntry;