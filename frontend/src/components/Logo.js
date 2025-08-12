import React from 'react';

const Logo = ({ style, text = '' }) => {
  return (
    <span className="court-logo" aria-label="court logo" style={style}>
      <svg
        width="30"
        height="30"
        viewBox="0 0 22 22"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ verticalAlign: 'middle', marginRight: '10px', ...style }}
      >
        {/* Roof */}
        <polygon points="11,4 4,8 18,8" fill="#4f8edc" />
        {/* Base */}
        <rect x="5" y="15" width="12" height="2" rx="1" fill="#4f8edc" />
        {/* Columns */}
        <rect x="6" y="9" width="1.2" height="6" rx="0.6" fill="#4f8edc" />
        <rect x="9" y="9" width="1.2" height="6" rx="0.6" fill="#4f8edc" />
        <rect x="12" y="9" width="1.2" height="6" rx="0.6" fill="#4f8edc" />
        <rect x="15" y="9" width="1.2" height="6" rx="0.6" fill="#4f8edc" />
        {/* Steps */}
        <rect x="7.5" y="17.5" width="7" height="1" rx="0.5" fill="#e3eafe" />
      </svg>
      {text && <span style={{ marginLeft: '10px', fontWeight: 'bold', fontSize: '1.2rem' }}>{text}</span>}
    </span>
  );
};

export default Logo;
