import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";
import { auth, db } from "../../config/firebase";
import "./habitSetup.css";

const SUGGESTED_HABITS = [
    { emoji: "💧", text: "Drink water" },
    { emoji: "🏃", text: "Exercise" },
    { emoji: "📚", text: "Study" },
    { emoji: "📖", text: "Read" },
    { emoji: "🥗", text: "Eat healthy" },
    { emoji: "🧘", text: "Meditate" },
    { emoji: "😴", text: "Sleep 7–8 hours" },
    { emoji: "📵", text: "Limit social media" }
];

const EMOJI_LIST = [
    ["🙂", "😊", "😄", "😁", "😌", "😴", "🤔", "😇", "😎", "🥰", "😍", "😤", "😑", "😐", "😬", "🥹", "😮", "😔"],
    ["🌱", "🌿", "🍃", "🌸", "🌼", "🌻", "🌞", "🌤️", "🌙", "🌧️", "🌈", "🔥", "💧", "❄️", "🌊", "🍀", "🌳", "🌲"],
    ["🏃", "💪", "🧘", "🚶", "🏋️", "🤸", "🛌", "💤", "🫀", "🫁", "🧠", "💊", "🩺", "🍎", "🍌", "🥗", "🍳", "☕"],
    ["🐶", "🐕", "🐩", "🐕‍🦺", "🐾", "🐱", "🐈", "🐈‍⬛", "🦮", "🦴", "🐰", "🐹", "🐭", "🐹", "🐦", "🦜", "🐢", "🦎"],
    ["📚", "📖", "✏️", "📝", "🖊️", "📒", "📓", "💻", "🖥️", "📅", "⏰", "⏳", "📈", "📊", "🎯", "📌", "🗂️"],
    ["🧹", "🧽", "🧼", "🪣", "🚿", "🛁", "🧺", "🧴", "🪥", "🪒", "🧻", "🗑️", "🧯", "🛠️", "🔧", "🔨", "📦"],
    ["📱", "📵", "🔕", "🔔", "🎧", "🎵", "🎶", "🎨", "🖌️", "💡", "⭐", "🌟", "🔥", "🏆", "🎉", "🎊", "🚀"]
];

const HabitSetup = () => {
    const navigate = useNavigate();
    const [selectedHabits, setSelectedHabits] = useState([]);
    const [customHabit, setCustomHabit] = useState("");
    const [customEmoji, setCustomEmoji] = useState("✨"); 
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);
    const [error, setError] = useState("");

    // Reset sidebar width for this page
    React.useEffect(() => {
        document.documentElement.style.setProperty('--sidebar-width', '0px');
        const originalPaddingBottom = document.body.style.paddingBottom;
        document.body.style.paddingBottom = '0px';

        return () => {
             document.documentElement.style.setProperty('--sidebar-width', '80px');
             document.body.style.paddingBottom = originalPaddingBottom;
        }
    }, []);

    const handleToggleHabit = (habit) => {
        if (selectedHabits.find(h => h.text === habit.text)) {
            setSelectedHabits(selectedHabits.filter(h => h.text !== habit.text));
        } else {
            if (selectedHabits.length >= 8) {
                setError("You can choose up to 8 habits.");
                return;
            }
            setSelectedHabits([...selectedHabits, habit]);
            setError("");
        }
    };

    const handleRemoveHabit = (habitToRemove) => {
        setSelectedHabits(selectedHabits.filter(h => h.text !== habitToRemove.text));
    };

    const handleAddCustomHabit = () => {
        if (!customHabit.trim()) return;
        
        const newHabit = { emoji: customEmoji, text: customHabit.trim() };
        
        // Prevent duplicates
        if (selectedHabits.find(h => h.text === newHabit.text)) {
            setCustomHabit("");
            return;
        }

        if (selectedHabits.length >= 8) {
            setError("You can choose up to 8 habits.");
            return;
        }

        setSelectedHabits([...selectedHabits, newHabit]);
        setCustomHabit("");
        setError("");
    };

    const handleEmojiSelect = (emoji) => {
        setCustomEmoji(emoji);
        setShowEmojiPicker(false);
    };

    const handleSave = async () => {
        const user = auth.currentUser;
        if (!user) return;

        try {
            const userRef = doc(db, 'users', user.uid);
            await setDoc(userRef, { defaultHabits: selectedHabits }, { merge: true });
            navigate("/home");
        } catch (err) {
            console.error("Error saving habits:", err);
            setError("Failed to save habits. Please try again.");
        }
    };

    return (
        <div className="habit-setup-container">
            <div className="habit-setup-card">
                <h1>Build Your Routine</h1>
                <p>Choose habits you want to track daily.</p>
                
                <div className="suggested-habits-grid">
                    {SUGGESTED_HABITS.map((habit, index) => (
                        <button 
                            key={index} 
                            className={`habit-chip ${selectedHabits.find(h => h.text === habit.text) ? 'selected' : ''}`}
                            onClick={() => handleToggleHabit(habit)}
                        >
                            <span className="habit-emoji">{habit.emoji}</span>
                            <span className="habit-text">{habit.text}</span>
                        </button>
                    ))}
                </div>

                <div className="custom-habit-section">
                    <label>Add Custom Habit</label>
                    <div className="custom-input-group">
                        <button 
                            className="emoji-picker-btn" 
                            onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                        >
                            {customEmoji}
                        </button>
                        
                        <input 
                            type="text" 
                            className="text-input"
                            value={customHabit} 
                            onChange={(e) => setCustomHabit(e.target.value)} 
                            placeholder="e.g. Walk the dog"
                            onKeyPress={(e) => e.key === 'Enter' && handleAddCustomHabit()}
                        />
                        <button onClick={handleAddCustomHabit} className="add-btn">Add</button>
                    </div>

                    {showEmojiPicker && (
                        <div className="emoji-picker-dropdown">
                            {EMOJI_LIST.map((row, rowIndex) => (
                                <div key={rowIndex} className="emoji-row">
                                    {row.map((emoji, idx) => (
                                        <span 
                                            key={idx} 
                                            className="emoji-item" 
                                            onClick={() => handleEmojiSelect(emoji)}
                                        >
                                            {emoji}
                                        </span>
                                    ))}
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {selectedHabits.length > 0 && (
                    <div className="selected-summary">
                        <h3>Selected: {selectedHabits.length}</h3>
                        <ul>
                            {selectedHabits.map((h, i) => (
                                <li 
                                    key={i} 
                                    onClick={() => handleRemoveHabit(h)}
                                    title="Click to remove"
                                >
                                    {h.emoji} {h.text} ✕
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                {error && <p className="error-message">{error}</p>}

                <button className="continue-button" onClick={handleSave}>
                    Start Journaling
                </button>
            </div>
        </div>
    );
};

export default HabitSetup;
