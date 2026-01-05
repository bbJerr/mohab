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
import LoadingGif from "../../images/mohab-loading.gif";
import MoodItem from "./MoodItem";
import HabitItem from "./HabitItem";

import happyGif from "../../images/mood-gifs/happy.gif";
import productiveGif from "../../images/mood-gifs/productive.gif";
import inspiredGif from "../../images/mood-gifs/inspired.gif";
import calmGif from "../../images/mood-gifs/calm.gif";
import neutralGif from "../../images/mood-gifs/neutral.gif";
import sadGif from "../../images/mood-gifs/sad.gif";
import tiredGif from "../../images/mood-gifs/tired.gif";
import sickGif from "../../images/mood-gifs/sick.gif";
import stressedGif from "../../images/mood-gifs/stressed.gif";
import angryGif from "../../images/mood-gifs/angry.gif";

const MOODS = [
  "happy", "productive", "inspired", "calm", "neutral", 
  "sad", "tired", "sick", "stressed", "angry"
];

const MOOD_GIFS = {
  happy: happyGif,
  productive: productiveGif,
  inspired: inspiredGif,
  calm: calmGif,
  neutral: neutralGif,
  sad: sadGif,
  tired: tiredGif,
  sick: sickGif,
  stressed: stressedGif,
  angry: angryGif
};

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

  const handleUpdateHabit = (index, updates) => {
    const updatedHabits = [...habits];
    updatedHabits[index] = { ...updatedHabits[index], ...updates };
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
            <div className="loading-container" style={{display:'flex', justifyContent:'center', alignItems:'center'}}>
               <img src={LoadingGif} alt="Loading..." className="loading-gif" />
            </div>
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
                  <MoodItem
                    key={m}
                    mood={m}
                    gifSrc={MOOD_GIFS[m]}
                    isSelected={mood === m}
                    onClick={handleMoodClick}
                  />
                ))}
              </div>
            </div>
            <div className="habit-tracker">
              <label className="heading">Habit Tracker</label>
              <div className="habits-container"> 
                {habits
                  .map((h, i) => ({ ...h, originalIndex: i }))
                  .sort((a, b) => {
                      if (a.completed === b.completed) return 0;
                      return a.completed ? 1 : -1;
                  })
                  .map((habitWrapper) => (
                    <HabitItem
                        key={habitWrapper.originalIndex}
                        habit={habitWrapper}
                        originalIndex={habitWrapper.originalIndex}
                        onUpdate={handleUpdateHabit}
                        onDelete={handleRemoveHabit}
                    />
                ))}

                {showNewHabitInput && habits.length < 9 && (
                   <div className="new-habit-wrapper">
                    <textarea
                      type="text"
                      className="new-habit-area"
                      value={newHabit}
                      onChange={(e) => {
                        if (e.target.value.length <= MAX_CHARACTERS) {
                          setNewHabit(e.target.value);
                        }
                      }}
                      placeholder="Emoji + Name..."
                      onBlur={handleAddHabit}
                      autoFocus
                    />
                   </div>
                )}
                {!showNewHabitInput && habits.length < 9 && (
                  <div className="add-habit-btn-container">
                    <FaPlus
                      size={24}
                      className="add-habit-icon"
                      onClick={() => setShowNewHabitInput(true)}
                    />
                  </div>
                )}
              </div>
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