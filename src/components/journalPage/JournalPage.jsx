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
  const [notes, setNotes] = useState(""); // Changed to string
  const [mood, setMood] = useState("");
  const [habits, setHabits] = useState([]);
  const [loading, setLoading] = useState(true);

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
        
        // Handle backward compatibility for notes: it might be an array or string
        if (Array.isArray(journalData.notes)) {
             setNotes(journalData.notes.join('\n'));
        } else {
             setNotes(journalData.notes || "");
        }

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

  const saveToFirestore = async (newData) => {
    if (!user) return;
    try {
      const docRef = doc(db, "users", user.uid, "journals", date);
      const currentData = {
        entry: journalEntry,
        notes, // This will now save as a string
        mood,
        habits,
        date, 
        ...newData
      };
      await setDoc(docRef, currentData, { merge: true });
    } catch (error) {
      console.error("Error saving to Firestore:", error);
    }
  };

  const handleNotesChange = (e) => {
      setNotes(e.target.value);
  };
  
  const handleNotesBlur = () => {
      saveToFirestore({ notes });
  };

  const handleUpdateHabit = (index, updates) => {
    const updatedHabits = [...habits];
    updatedHabits[index] = { ...updatedHabits[index], ...updates };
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
          <div className="title-text-wrapper" style={{flex: 1}}>
            <input
              value={journalEntry}
              onChange={(e) => handleJournalEntryChange(e.target.value)}
              onBlur={handleJournalEntryBlur}
              placeholder="Title / Summary..."
              className="entry-title-input"
              maxLength={60}
            />
            <h3>Journal Entry for {date}</h3>
          </div>
          <button onClick={() => navigate("/home")} className="btn-2">
            Back to Calendar
          </button>
        </div>
        <div className="journal-content">
          <div className="column notes-section">
            <label className="heading">My Notes</label>
            <div className="notepad-container">
                <textarea
                    value={notes}
                    onChange={handleNotesChange}
                    onBlur={handleNotesBlur}
                    className="notepad-textarea"
                    placeholder="Write your thoughts here..."
                    spellCheck={false}
                />
            </div>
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
                    />
                ))}
            </div>
          </div>
        </div>
        </div>

      </div>
    </div>
  );
};

export default JournalPage;