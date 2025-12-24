import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  FaPlus,
  FaTrash,
} from "react-icons/fa";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { auth, db } from "../../config/firebase";
import "./journalPage.css";
import Header from "../header/Header";

const MOODS = [
  "happy", "productive", "inspired", "calm", "neutral", 
  "sad", "tired", "sick", "stressed", "angry"
];

const JournalPage = () => {
  const { date } = useParams();
  const navigate = useNavigate();
  const [journalEntry, setJournalEntry] = useState("");
  const [notes, setNotes] = useState([]);
  const [newNote, setNewNote] = useState("");
  const [showNewNoteInput, setShowNewNoteInput] = useState(false);
  const [mood, setMood] = useState("");
  const [habits, setHabits] = useState([]);
  const [newHabit, setNewHabit] = useState("");
  const [showNewHabitInput, setShowNewHabitInput] = useState(false);
  const [editingHabitIndex, setEditingHabitIndex] = useState(null);
  const [loading, setLoading] = useState(true);

  const MAX_CHARACTERS = 69; 

  const user = auth.currentUser;

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      setLoading(true);
      try {
        const docRef = doc(db, "users", user.uid, "journals", date);
        const docSnap = await getDoc(docRef);

        let journalData = {};
        if (docSnap.exists()) {
          journalData = docSnap.data();
        }

        setJournalEntry(journalData.entry || "");
        setNotes(journalData.notes || []);
        setMood(journalData.mood || "");

        if (journalData.habits && journalData.habits.length > 0) {
          setHabits(journalData.habits);
        } else {
          // Load default habits if no habits on this specific day
          const userRef = doc(db, "users", user.uid);
          const userSnap = await getDoc(userRef);
          if (userSnap.exists() && userSnap.data().defaultHabits) {
            const defaults = userSnap.data().defaultHabits.map((h) => ({
              text: `${h.emoji} ${h.text}`,
              completed: false,
            }));
            setHabits(defaults);
          } else {
            setHabits([]);
          }
        }
      } catch (error) {
        console.error("Error fetching journal data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [date, user]);

  useEffect(() => {
     // Auto-resize textarea
     document.querySelectorAll('.note-input').forEach(textarea => {
       textarea.style.height = 'auto'; 
       textarea.style.height = `${textarea.scrollHeight}px`; 
     });
   }, [notes]);

  const saveToFirestore = async (newData) => {
    if (!user) return;
    try {
      const docRef = doc(db, "users", user.uid, "journals", date);
      // We merge with existing state to ensure we don't overwrite other fields if we only pass partial update
      // But here we construct the full object from state + newData
      const currentData = {
        entry: journalEntry,
        notes,
        mood,
        habits,
        date, // helpful to verify date
        ...newData
      };
      await setDoc(docRef, currentData, { merge: true });
    } catch (error) {
      console.error("Error saving to Firestore:", error);
    }
  };

  const handleAddNote = () => {
    if (newNote.trim()) {
      const updatedNotes = [...notes, newNote.trim()];
      setNotes(updatedNotes);
      saveToFirestore({ notes: updatedNotes });
    }
    setNewNote("");
    setShowNewNoteInput(false);
  };

  const handleNoteChange = (index, value) => {
    const updatedNotes = [...notes];
    updatedNotes[index] = value;
    setNotes(updatedNotes);
  };

  const handleNoteBlur = (index) => {
    if (notes[index].trim() === "") {
      handleRemoveNote(index);
    } else {
      saveToFirestore({ notes });
    }
  };

  const handleNoteKeyPress = (event, index) => {
    if (event.key === "Enter") {
      handleNoteBlur(index);
    }
  };

  const handleRemoveNote = (index) => {
    const updatedNotes = notes.filter((_, i) => i !== index);
    setNotes(updatedNotes);
    saveToFirestore({ notes: updatedNotes });
  };

  const handleAddHabit = () => {
    if (newHabit.trim()) {
      if (newHabit.trim().length <= MAX_CHARACTERS) {
        if (habits.length < 9) { 
          const updatedHabits = [
            ...habits,
            { text: newHabit.trim(), completed: false },
          ];
          setHabits(updatedHabits);
          saveToFirestore({ habits: updatedHabits });
          setNewHabit("");
          setShowNewHabitInput(false);
        } else {
          alert("You can only create up to 9 habits.");
        }
      } else {
        alert(`Habit text must be less than or equal to ${MAX_CHARACTERS} characters.`);
      }
    } else {
      setShowNewHabitInput(false);
      setNewHabit("");
    }
  };

  const handleToggleHabit = (index) => {
    const updatedHabits = habits.map((habit, i) =>
      i === index ? { ...habit, completed: !habit.completed } : habit
    );
    setHabits(updatedHabits);
    saveToFirestore({ habits: updatedHabits });
  };

  const handleRemoveHabit = (index) => {
    const updatedHabits = habits.filter((_, i) => i !== index);
    setHabits(updatedHabits);
    saveToFirestore({ habits: updatedHabits });
  };

  const handleMoodClick = (selectedMood) => {
    setMood(selectedMood);
    saveToFirestore({ mood: selectedMood });
  };

  const handleHabitEdit = (index) => {
    setEditingHabitIndex(index);
  };

  const handleHabitChange = (index, value) => {
    if (value.length <= MAX_CHARACTERS) {
      const updatedHabits = [...habits];
      updatedHabits[index].text = value;
      setHabits(updatedHabits);
    } else {
      alert(`Habit text must be less than or equal to ${MAX_CHARACTERS} characters.`);
    }
  };

  const handleHabitBlur = (index) => {
    if (editingHabitIndex !== null) {
      if (habits[index].text.trim() === "") {
        handleRemoveHabit(index);
      } else {
        saveToFirestore({ habits });
      }
      setEditingHabitIndex(null);
    }
  };

  const handleHabitKeyPress = (event, index) => {
    if (event.key === "Enter") {
      handleHabitBlur(index);
    }
  };

  const handleJournalEntryChange = (value) => {
    setJournalEntry(value);
  };

  const handleJournalEntryBlur = () => {
      saveToFirestore({ entry: journalEntry });
  };

  if (loading) {
      return (
          <div className="whole-page">
            <Header />
            <div className="loading-container" style={{display:'flex', justifyContent:'center', marginTop:'50px'}}>Loading...</div>
          </div>
      )
  }

  return (
    <div className="whole-page">
      <Header />
      <div className="journal-page">
        <div className="journal-title">
          <input
            value={journalEntry}
            onChange={(e) => handleJournalEntryChange(e.target.value)}
            onBlur={handleJournalEntryBlur}
            placeholder="Title / Summary..."
            className="entry-title-input"  
          />
          <h3>Journal Entry for {date}</h3>
        </div>
        <div className="journal-content">
          <div className="column notes-section">
            <label className="heading">My Notes</label>
            <ul>
              {notes.map((note, index) => (
                <li key={index} className="note-item">
                  <div className="note-input-container">
                    <textarea
                      value={note}
                      onChange={(e) => handleNoteChange(index, e.target.value)}
                      onBlur={() => handleNoteBlur(index)}
                      onKeyPress={(e) => handleNoteKeyPress(e, index)}
                      className="note-input"
                    />
                    <FaTrash
                      size={20}
                      onClick={() => handleRemoveNote(index)}
                      className="trash-icon"
                    />
                  </div>
                </li>
              ))}
              {showNewNoteInput && (
                <li className="new-note-input">
                  <textarea
                    type="text"
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    placeholder="Add a new note"
                    onBlur={() => {
                      if (!newNote.trim()) {
                        setShowNewNoteInput(false);
                        return;
                      }
                      handleAddNote();
                    }}
                    onKeyPress={(e) => {
                      if (e.key === "Enter") {
                        if (!newNote.trim()) {
                          setShowNewNoteInput(false);
                          return;
                        }
                        handleAddNote();
                      }
                    }}
                  />
                </li>
              )}
              <li>
                <FaPlus
                  size={24}
                  style={{ cursor: "pointer" }}
                  onClick={() => setShowNewNoteInput(true)}
                />
              </li>
            </ul>
          </div>
          <div className="column mood-habits-section">
            <div className="mood-tracker">
              <label className="heading">Mood Tracker</label>
              <div className="mood-grid">
                {MOODS.map((m) => (
                  <button
                    key={m}
                    className={`mood-chip ${mood === m ? "selected" : ""}`}
                    onClick={() => handleMoodClick(m)}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
            <div className="habit-tracker">
              <label className="heading">Habit Tracker</label>
              <ul>
                {habits.map((habit, index) => (
                  <li key={index} className="habit-item">
                    {editingHabitIndex === index ? (
                      <textarea
                        value={habit.text}
                        onChange={(e) =>
                          handleHabitChange(index, e.target.value)
                        }
                        onBlur={() => handleHabitBlur(index)}
                        onKeyPress={(e) => handleHabitKeyPress(e, index)}
                        className="habit-input"
                      />
                    ) : (
                      <>
                        <input
                          type="checkbox"
                          checked={habit.completed}
                          onChange={() => handleToggleHabit(index)}
                        />
                        <span
                          onClick={() => handleHabitEdit(index)}
                          style={{ cursor: "pointer" }}
                        >
                          {habit.text}
                        </span>
                        <FaTrash
                          size={20}
                          className="trash-icon"
                          onClick={() => handleRemoveHabit(index)}
                        />
                      </>
                    )}
                  </li>
                ))}
                {showNewHabitInput && habits.length < 9 && (
                  <li className="new-habit-input">
                    <textarea
                      type="text"
                      value={newHabit}
                      onChange={(e) => {
                        if (e.target.value.length <= MAX_CHARACTERS) {
                          setNewHabit(e.target.value);
                        }
                      }}
                      placeholder="Add new habit"
                      onBlur={handleAddHabit}
                    />
                  </li>
                )}
                {!showNewHabitInput && habits.length < 9 && (
                  <li>
                    <FaPlus
                      size={24}
                      className="add-habit-icon"
                      onClick={() => setShowNewHabitInput(true)}
                    />
                  </li>
                )}
              </ul>
            </div>
          </div>
        </div>
        <button onClick={() => navigate("/home")} className="btn-2">
          Back to Calendar
        </button>
      </div>
    </div>
  );
};

export default JournalPage;