import React, { useState, useRef, useEffect } from 'react';
import { FaCheck, FaPen } from 'react-icons/fa';

const HabitItem = ({ 
  habit, 
  originalIndex,
  onUpdate, 
  onDelete
}) => {
  const [isRingHovered, setIsRingHovered] = useState(false);
  const [isCenterHovered, setIsCenterHovered] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [internalProgress, setInternalProgress] = useState(habit.progress || (habit.completed ? 100 : 0));
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState("");
  const circleRef = useRef(null);

  const parseHabitText = (str) => {
    const trimmed = str.trim();
    const firstSpace = trimmed.indexOf(' ');
    if (firstSpace !== -1) {
      return { emoji: trimmed.substring(0, firstSpace), name: trimmed.substring(firstSpace + 1) };
    }
    if (trimmed.length > 0) {
       const chars = [...trimmed];
       return { emoji: chars[0], name: chars.slice(1).join('') };
    }
    return { emoji: '📝', name: trimmed };
  };

  const { emoji, name } = parseHabitText(habit.text);

  useEffect(() => {
    setInternalProgress(habit.progress || (habit.completed ? 100 : 0));
  }, [habit.progress, habit.completed]);

  // Increased size
  const size = 120;
  const strokeWidth = 8;
  const center = size / 2;
  const radius = (size - strokeWidth) / 2; 
  const circumference = 2 * Math.PI * radius;
  
  const getProgressFromEvent = (e) => {
    if (!circleRef.current) return 0;
    const rect = circleRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const x = e.clientX - cx;
    const y = e.clientY - cy;
    
    let angle = Math.atan2(y, x);
    angle += Math.PI / 2;
    if (angle < 0) angle += 2 * Math.PI;
    
    let pct = (angle / (2 * Math.PI)) * 100;
    return Math.min(100, Math.max(0, pct));
  };
  
  const handleRingMouseDown = (e) => {
      e.stopPropagation(); // Prevent affecting center
      setIsDragging(true);
      const newProgress = getProgressFromEvent(e);
      setInternalProgress(newProgress);
  };

  const handleMouseMove = (e) => {
    if (isDragging) {
      const newProgress = getProgressFromEvent(e);
      setInternalProgress(newProgress);
    }
  };

  const handleMouseUp = () => {
    if (isDragging) {
      setIsDragging(false);
      const isComplete = internalProgress >= 99;
      onUpdate(originalIndex, { 
        progress: internalProgress, 
        completed: isComplete 
      });
    }
  };

  const handleCenterClick = (e) => {
    e.stopPropagation();
    const newCompleted = !habit.completed;
    const newProgress = newCompleted ? 100 : 0;
    setInternalProgress(newProgress);
    onUpdate(originalIndex, { 
        completed: newCompleted,
        progress: newProgress 
    });
  };

  const startEditing = () => {
    setEditText(name);
    setIsEditing(true);
  };

  const saveEdit = () => {
    const newText = `${emoji} ${editText}`;
    onUpdate(originalIndex, { text: newText });
    setIsEditing(false);
    setEditText("");
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') saveEdit();
  };

  const renderCenterContent = () => {
    if (isDragging) {
        return (
            <span className="habit-percentage">
                {Math.round(internalProgress)}%
            </span>
        );
    }

    if (isCenterHovered) {
         return (
            <div className="emoji-content-wrapper">
                 <span className="habit-emoji faded">
                     {emoji}
                 </span>
                 <FaCheck className="check-overlay-icon" />
            </div>
        );
    }

    return (
        <div className="emoji-content-wrapper">
             <span className="habit-emoji">
                 {emoji}
             </span>
        </div>
    );
  };

  return (
    <div 
      className={`habit-circle-item ${habit.completed ? 'completed' : ''}`}
      onContextMenu={(e) => { e.preventDefault(); onDelete(originalIndex); }}
      title="Right click to delete"
    >
      <div 
        className="circle-wrapper"
        data-size="large"
        ref={circleRef}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={() => {
            if(isDragging) handleMouseUp();
            setIsRingHovered(false);
            setIsCenterHovered(false);
        }}
      >
        <svg 
            width={size} 
            height={size} 
            viewBox={`0 0 ${size} ${size}`} 
            className="progress-ring"
            onMouseEnter={() => setIsRingHovered(true)}
            onMouseLeave={() => setIsRingHovered(false)}
            onMouseDown={handleRingMouseDown}
            style={{ pointerEvents: 'none' }} 
        >
          {/* Background Track */}
          <circle
            stroke="var(--primary)"
            strokeWidth={strokeWidth}
            fill="none" 
            r={radius}
            cx={center}
            cy={center}
            style={{ pointerEvents: 'stroke', cursor: 'pointer' }} 
          />
          {/* Progress Circle */}
          <circle
            className="progress-ring__circle"
            stroke={habit.completed ? 'var(--secondary)' : 'var(--text-primary)'}
            strokeWidth={strokeWidth}
            fill="none"
            r={radius}
            cx={center}
            cy={center}
            strokeDasharray={`${circumference} ${circumference}`}
            strokeDashoffset={circumference - (internalProgress / 100) * circumference}
            strokeLinecap="round"
            style={{ 
                transition: isDragging ? 'none' : 'stroke-dashoffset 0.5s ease, stroke 0.3s ease',
                pointerEvents: 'stroke', 
                cursor: 'pointer' 
            }}
          />
        </svg>

        <div 
            className="circle-inner-bg"
            style={{
                width: size - (strokeWidth * 4), 
                height: size - (strokeWidth * 4),
                left: strokeWidth * 2,
                top: strokeWidth * 2
            }}
            onMouseEnter={() => setIsCenterHovered(true)}
            onMouseLeave={() => setIsCenterHovered(false)}
            onClick={handleCenterClick}
        >
           {renderCenterContent()}
        </div>
      </div>

      <div className="habit-label-container">
        {isEditing ? (
            <input 
                autoFocus
                className="habit-edit-input"
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                onBlur={saveEdit}
                onKeyDown={handleKeyDown}
                onClick={(e) => e.stopPropagation()} 
            />
        ) : (
            <span className="habit-name" onClick={startEditing}>
                {name} <FaPen size={10} style={{opacity: 0.3, marginLeft: 4}}/>
            </span>
        )}
      </div>

    </div>
  );
};

export default HabitItem;
