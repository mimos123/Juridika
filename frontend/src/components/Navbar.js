import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Navbar = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      navigate('/login');
    }
  };

  return (
    <nav className="nav-glass">
      <div className="nav-inner">
        {/* Logo/Brand */}
        <div className="nav-logo">
          <span className="court-logo" aria-label="court logo">
            <svg width="30" height="30" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg" style={{verticalAlign:'middle',marginRight:'10px'}}>
              {/* Roof */}
              <polygon points="11,4 4,8 18,8" fill="#4f8edc"/>
              {/* Base */}
              <rect x="5" y="15" width="12" height="2" rx="1" fill="#4f8edc"/>
              {/* Columns */}
              <rect x="6" y="9" width="1.2" height="6" rx="0.6" fill="#4f8edc"/>
              <rect x="9.1" y="9" width="1.2" height="6" rx="0.6" fill="#4f8edc"/>
              <rect x="11.7" y="9" width="1.2" height="6" rx="0.6" fill="#4f8edc"/>
              <rect x="14.1" y="9" width="1.2" height="6" rx="0.6" fill="#4f8edc"/>
              {/* Steps */}
              <rect x="7.5" y="17.5" width="7" height="1" rx="0.5" fill="#e3eafe"/>
            </svg>
          </span>
          Juridika
        </div>
        {/* Center nav links */}
        <ul className="nav-links">
          <li><a href="/about" className="nav-link">About us</a></li>
          <li><a href="/avocats" className="nav-link">Avocat</a></li>
          <li><a href="/Q&A" className="nav-link">FAQ</a></li>
          <li><a href="/contact" className="nav-link">Contact</a></li>
        </ul>
        {/* Right side buttons */}
        <div className="nav-actions">
          {user ? (
            <>
              <button className="nav-btn nav-btn-signup" onClick={() => navigate('/profile')}>Profile</button>
              <button className="nav-btn nav-btn-login" onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <>
              <button className="nav-btn nav-btn-signup" onClick={() => navigate('/signup')}>Sign up</button>
              <button className="nav-btn nav-btn-login" onClick={() => navigate('/login')}>Login</button>
            </>
          )}
        </div>
      </div>
      <style>{`
        .nav-glass {
          width: 100vw;
          display: flex;
          justify-content: center;
          align-items: flex-start;
          margin-top: 8px;
          margin-bottom: 15px;
          position: relative;
          z-index: 12;
        }
        .nav-inner {
          width: 90vw;
          max-width: 1100px;
          min-height: 60px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          background: rgba(255,255,255,0.55);
          box-shadow: 0 8px 32px 0 rgba(31,38,135,0.18);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border-radius: 40px;
          border: 1.5px solid rgba(102,126,234,0.18);
          padding: 0 32px;
          position: relative;
        }
        .nav-logo {
          color: #4f8edc;
          font-size: 1.35rem;
          font-weight: 700;
          letter-spacing: 0.5px;
          margin-right: 32px;
          white-space: nowrap;
          display: flex;
          align-items: center;
        }
        .court-logo {
          display: inline-flex;
          align-items: center;
          height: 2.1em;
        }
        .nav-links {
          display: flex;
          flex: 1;
          justify-content: center;
          align-items: center;
          gap: 36px;
          list-style: none;
          margin: 0;
          padding: 0;
        }
        .nav-link {
          color: #4f8edc;
          font-weight: 500;
          font-size: 1.08rem;
          text-decoration: none;
          padding: 6px 10px;
          border-radius: 8px;
          transition: background 0.18s, color 0.18s;
        }
        .nav-link:hover {
          background: rgba(102,126,234,0.08);
          color: #2a5fa7;
        }
        .nav-actions {
          display: flex;
          gap: 10px;
          margin-left: 32px;
        }
        .nav-btn {
          font-size: 1rem;
          font-weight: 600;
          border: none;
          outline: none;
          border-radius: 22px;
          padding: 8px 28px;
          cursor: pointer;
          transition: background 0.18s, color 0.18s, box-shadow 0.18s;
          box-shadow: 0 2px 8px 0 rgba(31,38,135,0.08);
        }
        .nav-btn-signup {
          background: #fff;
          color: #4f8edc;
          border: 1.5px solid #e3eafe;
        }
        .nav-btn-signup:hover {
          background: #e3eafe;
        }
        .nav-btn-login {
          background: #e3eafe;
          color: #4f8edc;
          border: 1.5px solid #e3eafe;
        }
        .nav-btn-login:hover {
          background: #d0e0fa;
        }
        @media (max-width: 900px) {
          .nav-inner { padding: 0 10px; }
          .nav-links { gap: 18px; }
        }
        @media (max-width: 700px) {
          .nav-inner { flex-direction: column; align-items: stretch; padding: 10px 4px; border-radius: 1.5rem; min-height: unset; }
          .nav-links { flex-wrap: wrap; gap: 10px; justify-content: center; }
          .nav-logo, .nav-actions { margin: 0 0 10px 0; justify-content: center; }
        }
      `}</style>
    </nav>
  );
};

export default Navbar;
