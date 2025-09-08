import React from 'react';

const IconCourthouse = ({ className = '', width = 36, height = 36 }) => (
  <svg
    className={className}
    width={width}
    height={height}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    focusable="false"
  >
    <path d="M12 2L2 7h20L12 2z" stroke="#1B263B" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M4 10h16v2H4v-2zM6 12v6M10 12v6M14 12v6M18 12v6" stroke="#1B263B" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

export default IconCourthouse;
