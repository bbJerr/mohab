import React, { useState, useEffect } from 'react';

const MoodItem = ({ mood, gifSrc, isSelected, onClick }) => {
  const [staticSrc, setStaticSrc] = useState(null);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    const img = new Image();
    img.crossOrigin = "Anonymous";
    
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);
      try {
          const dataUrl = canvas.toDataURL();
          setStaticSrc(dataUrl);
      } catch (e) {
          console.warn("Could not generate static thumbnail for gif", e);
      }
    };

    img.src = gifSrc;
  }, [gifSrc]);

  return (
    <div 
      className={`mood-item ${isSelected ? 'selected' : ''}`}
      onClick={() => onClick(mood)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
       <div className="mood-icon-wrapper">
          <img 
            src={(isHovered || isSelected) ? gifSrc : (staticSrc || gifSrc)} 
            alt={mood} 
            className="mood-gif"
          />
       </div>
       <span className="mood-label">{mood}</span>
    </div>
  );
};

export default MoodItem;
