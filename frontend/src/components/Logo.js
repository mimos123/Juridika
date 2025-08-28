import React from 'react';
import { useNavigate } from 'react-router-dom';

const Logo = ({ style, text = '' }) => {
  const navigate = useNavigate();
  
  return (
    <div className="nav-logo">
      <button
        type="button"
        onClick={() => navigate('/')}
        style={{
          background: 'none',
          border: 'none',
          padding: 0,
          cursor: 'pointer',
          color: '#fffffff',
          fontSize: '1.35rem',
          fontWeight: '700',
          letterSpacing: '0.5px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}
        aria-label="Go to homepage"
      >
        <span className="court-logo" aria-label="court logo" style={style}>
          <svg
            width="50"
            height="50"
            viewBox="0 0 22 22"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            style={{ verticalAlign: 'middle', ...style }}
          >
            {/* Roof */}
            <polygon points="11,4 4,8 18,8" fill="#ffffff" />
            {/* Base */}
            <rect x="5" y="15" width="12" height="2" rx="1" fill="#ffffff" />
            {/* Columns */}
            <rect x="6" y="9" width="1.2" height="6" rx="0.6" fill="#ffffff" />
            <rect x="9" y="9" width="1.2" height="6" rx="0.6" fill="#ffffff" />
            <rect x="12" y="9" width="1.2" height="6" rx="0.6" fill="#ffffff" />
            <rect x="15" y="9" width="1.2" height="6" rx="0.6" fill="#ffffff" />
            {/* Steps */}
            <rect x="7.5" y="17.5" width="7" height="1" rx="0.5" fill="#ffffff" />
          </svg>
          {text && <span style={{ color: '#ffffff', marginLeft: '10px', fontWeight: 'bold', fontSize: '1.2rem' }}>{text}</span>}
        </span>
        <span>Juridika</span>
      </button>
      <style jsx>{`
        .nav-logo {
          color: #FFFFFF;
          font-size: 1.35rem;
          font-weight: 700;
          letter-spacing: 0.5px;
          margin-right: 32px;
          white-space: nowrap;
          display: flex;
          align-items: center;
        }
        
        .nav-logo button {
          color: inherit;
          font-size: inherit;
          font-weight: inherit;
          letter-spacing: inherit;
          display: flex;
          align-items: center;
          gap: 8px;
        }
        
        .court-logo {
          display: flex;
          align-items: center;
        }
      `}</style>
    </div>
    
  );
};

export default Logo;
