import React, { useState, useEffect } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { auth, db } from "../../config/firebase";
import { FaTrash, FaPlus, FaPen } from "react-icons/fa";
import "./manageHabits.css";

const EMOJI_LIST = [
    ["🙂", "😊", "😄", "😁", "😌", "😴", "🤔", "😇", "😎", "🥰", "😍", "😤", "😑", "😐", "😬", "🥹", "😮", "😔"],
    ["🌱", "🌿", "🍃", "🌸", "🌼", "🌻", "🌞", "🌤️", "🌙", "🌧️", "🌈", "🔥", "💧", "❄️", "🌊", "🍀", "🌳", "🌲"],
    ["🏃", "💪", "🧘", "🚶", "🏋️", "🤸", "🛌", "💤", "🫀", "🫁", "🧠", "💊", "🩺", "🍎", "🍌", "🥗", "🍳", "☕"],
    ["🐶", "🐕", "🐩", "🐕‍🦺", "🐾", "🐱", "🐈", "🐈‍⬛", "🦮", "🦴", "🐰", "🐹", "🐭", "🐹", "🐦", "🦜", "🐢", "🦎"],
    ["📚", "📖", "✏️", "📝", "🖊️", "📒", "📓", "💻", "🖥️", "📅", "⏰", "⏳", "📈", "📊", "🎯", "📌", "🗂️"],
    ["🧹", "🧽", "🧼", "🪣", "🚿", "🛁", "🧺", "🧴", "🪥", "🪒", "🧻", "🗑️", "🧯", "🛠️", "🔧", "🔨", "📦"],
    ["📱", "📵", "🔕", "🔔", "🎧", "🎵", "🎶", "🎨", "🖌️", "💡", "⭐", "🌟", "🔥", "🏆", "🎉", "🎊", "🚀"]
];

const ManageHabitsModal = ({ isOpen, onClose }) => {
    const [defaultHabits, setDefaultHabits] = useState([]);
    const [isAddingHabit, setIsAddingHabit] = useState(false);
    
    // Adding state
    const [newHabitName, setNewHabitName] = useState("");
    const [newHabitEmoji, setNewHabitEmoji] = useState("✨");
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);

    const [editingIndex, setEditingIndex] = useState(null);
    const [editValue, setEditValue] = useState("");
    const [error, setError] = useState("");
    const user = auth.currentUser;

    const MAX_HABITS = 8;
    const MAX_CHARACTERS = 69;

    useEffect(() => {
        if (isOpen && user) {
            fetchDefaultHabits();
        }
    }, [isOpen, user]);

    const fetchDefaultHabits = async () => {
        try {
            const userRef = doc(db, "users", user.uid);
            const userSnap = await getDoc(userRef);
            if (userSnap.exists() && userSnap.data().defaultHabits) {
                setDefaultHabits(userSnap.data().defaultHabits);
            } else {
                setDefaultHabits([]);
            }
        } catch (err) {
            console.error("Error fetching defaults:", err);
            setError("Failed to load habits.");
        }
    };

    const saveDefaults = async (newHabits) => {
        try {
            const userRef = doc(db, "users", user.uid);
            await setDoc(userRef, { defaultHabits: newHabits }, { merge: true });
            setDefaultHabits(newHabits);
            setError("");
        } catch (err) {
            console.error("Error saving defaults:", err);
            setError("Failed to save changes.");
        }
    };

    const handleAddHabit = () => {
        if (!newHabitName.trim()) {
            setError("Please enter a habit name.");
            return;
        }
        if (defaultHabits.length >= MAX_HABITS) {
            setError(`You can only have ${MAX_HABITS} default habits.`);
            return;
        }
        if (newHabitName.length > MAX_CHARACTERS) {
            setError(`Habit text too long.`);
            return;
        }

        // Check for duplicates
        if (defaultHabits.some(h => h.text === newHabitName.trim() && h.emoji === newHabitEmoji)) {
             setError("Habit already exists.");
             return;
        }

        const newObj = {
            emoji: newHabitEmoji,
            text: newHabitName.trim()
        };

        const updated = [...defaultHabits, newObj];
        saveDefaults(updated);
        resetAddState();
    };

    const resetAddState = () => {
        setNewHabitName("");
        setNewHabitEmoji("✨");
        setIsAddingHabit(false);
        setShowEmojiPicker(false);
        setError("");
    };

    const handleEmojiSelect = (emoji) => {
        setNewHabitEmoji(emoji);
        setShowEmojiPicker(false);
    };

    const handleDelete = (index) => {
        const updated = defaultHabits.filter((_, i) => i !== index);
        saveDefaults(updated);
    };

    const startEditing = (index, currentName) => {
        setEditingIndex(index);
        setEditValue(currentName);
    };

    const saveEdit = (index) => {
        if (!editValue.trim()) return; 
        if (editValue.length > MAX_CHARACTERS) return;

        const updated = [...defaultHabits];
        updated[index].text = editValue.trim();
        saveDefaults(updated);
        setEditingIndex(null);
    };

    const handleKeyPress = (e, index) => {
        if(e.key === 'Enter') saveEdit(index);
    };

    if (!isOpen) return null;

    return (
        <div className="modal-overlay">
            <div className="manage-habits-modal">
                <div className="modal-header">
                    <h2>Manage Habits</h2>
                    <span className="habit-count">{defaultHabits.length}/{MAX_HABITS}</span>
                </div>
                
                <p className="manage-subtitle">These habits will appear on new journal entries.</p>

                <ul className="manage-list">
                    {defaultHabits.map((bgHabit, index) => (
                        <li key={index} className="manage-item">
                            <span className="manage-emoji">{bgHabit.emoji}</span>
                            
                            {editingIndex === index ? (
                                <input 
                                    className="manage-input"
                                    value={editValue}
                                    onChange={(e) => setEditValue(e.target.value)}
                                    onBlur={() => saveEdit(index)}
                                    onKeyPress={(e) => handleKeyPress(e, index)}
                                    autoFocus
                                />
                            ) : (
                                <span className="manage-text" onClick={() => startEditing(index, bgHabit.text)}>
                                    {bgHabit.text}
                                    <FaPen size={10} className="manage-edit-icon"/>
                                </span>
                            )}

                            <FaTrash 
                                className="manage-delete-icon" 
                                onClick={() => handleDelete(index)}
                            />
                        </li>
                    ))}
                </ul>

                {/* Inline Add Section */}
                {isAddingHabit ? (
                    <div className="custom-habit-section">
                        <div className="custom-input-group">
                            <button 
                                className="emoji-picker-btn" 
                                onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                            >
                                {newHabitEmoji}
                            </button>
                            
                            <input 
                                type="text" 
                                className="text-input"
                                value={newHabitName} 
                                onChange={(e) => setNewHabitName(e.target.value)} 
                                placeholder="e.g. Read a book"
                                onKeyPress={(e) => e.key === 'Enter' && handleAddHabit()}
                                autoFocus
                            />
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

                        <div className="add-actions">
                             <button className="cancel-add-btn" onClick={resetAddState}>Cancel</button>
                             <button className="save-add-btn" onClick={handleAddHabit}>Save</button>
                        </div>
                    </div>
                ) : (
                    <>
                        {defaultHabits.length < MAX_HABITS && (
                        <div className="manage-add-row" onClick={() => setIsAddingHabit(true)}>
                            <FaPlus /> <span>Add Default Habit</span>
                        </div>
                        )}
                    </>
                )}
                
                {error && <p className="error-message">{error}</p>}

                <div className="modal-actions">
                    <button className="close-btn" onClick={onClose}>Close</button>
                </div>
            </div>
        </div>
    );
};

export default ManageHabitsModal;
