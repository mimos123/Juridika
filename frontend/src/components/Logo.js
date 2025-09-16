import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const Logo = ({ variant = 'default', text = '' , size = 50, className = '' }) => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  
  return (
    <div className={`nav-logo ${className} ${variant === 'green' ? 'logo--green' : ''}`} aria-hidden={false}>
      <button type="button" onClick={() => navigate('/')} className="logo-button" aria-label={t('nav.brandName')}>
        <span className="court-logo" aria-hidden="true">
          <svg
            width={size}
            height={size}
            viewBox="0 0 22 22"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="court-svg"
            role="img"
          >
            {/* Roof */}
            <polygon points="11,4 4,8 18,8" fill="currentColor" />
            {/* Base */}
            <rect x="5" y="15" width="12" height="2" rx="1" fill="currentColor" />
            {/* Columns */}
            <rect x="6" y="9" width="1.2" height="6" rx="0.6" fill="currentColor" />
            <rect x="9" y="9" width="1.2" height="6" rx="0.6" fill="currentColor" />
            <rect x="12" y="9" width="1.2" height="6" rx="0.6" fill="currentColor" />
            <rect x="15" y="9" width="1.2" height="6" rx="0.6" fill="currentColor" />
            {/* Steps */}
            <rect x="7.5" y="17.5" width="7" height="1" rx="0.5" fill="currentColor" />
          </svg>
        </span>
        <span className="nav-text">{t('logo.brandName')}</span>
      </button>
  <style>{`
        .nav-logo {
          font-size: 1.1rem;
          font-weight: 700;
          letter-spacing: 0.4px;
          margin-right: 16px;
          display: flex;
          align-items: center;
          max-width: 100%;
        }

        /* When Arabic is active, use Tajawal and flip spacing for RTL */
        html.lang-ar .nav-logo {
          margin-right: 0;
          margin-left: 16px;
        }
        html.lang-ar .nav-text {
          font-family: 'Tajawal', 'Noto Nastaliq Urdu', 'Segoe UI', Tahoma, Arial, sans-serif;
          font-weight: 700;
        }

        .logo-button {
          display: flex;
          align-items: center;
          gap: 10px;
          background: none;
          border: none;
          padding: 0;
          cursor: pointer;
          color: var(--neutral-white);
          font-weight: 700;
          font-size: 1rem;
        }

        .court-logo { display:flex; align-items:center; flex-shrink:0 }
        .court-svg { display:block; vertical-align:middle; color: var(--neutral-white); }

  .nav-text { color: var(--neutral-white); font-weight:800; }

        /* variant when logo sits on navy background and we want green icon */
        .logo--green .court-svg { color: var(--secondary-deep-green); }
        .logo--green .nav-text { color: var(--neutral-white); }

        @media (max-width: 480px) {
          .nav-text { display: none }
        }
  `}</style>
    </div>
    
  );
};

export default Logo;
