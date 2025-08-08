import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Navbar = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef();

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
              <rect x="9" y="9" width="1.2" height="6" rx="0.6" fill="#4f8edc"/>
              <rect x="12" y="9" width="1.2" height="6" rx="0.6" fill="#4f8edc"/>
              <rect x="15" y="9" width="1.2" height="6" rx="0.6" fill="#4f8edc"/>
              {/* Steps */}
              <rect x="7.5" y="17.5" width="7" height="1" rx="0.5" fill="#e3eafe"/>
            </svg>
          </span>
          Juridika
        </div>
        {/* Hamburger icon for mobile */}
        <button className={`hamburger${mobileMenuOpen ? ' open' : ''}`} aria-label="Menu" onClick={() => setMobileMenuOpen(v => !v)}>
          <span/>
          <span/>
          <span/>
        </button>
        {/* Desktop nav links and actions */}
        <div className={`nav-desktop${mobileMenuOpen ? ' nav-mobile-open' : ''}`}>
          <ul className="nav-links">
            <li><a href="/about" className="nav-link">About us</a></li>
            <li><a href="/avocats" className="nav-link">Avocat</a></li>
            <li><a href="/Q&A" className="nav-link">FAQ</a></li>
            <li><a href="/contact" className="nav-link">Contact</a></li>
          </ul>
          <div className="nav-actions" ref={dropdownRef}>
            {user ? (
              <div className="dropdown">
                <button className="ghost-button dropdown-toggle" onClick={() => setDropdownOpen(v => !v)}>
                  Profile
                </button>
                {dropdownOpen && (
                  <div className="dropdown-menu">
                    <button className="ghost-button dropdown-item" onClick={() => { setDropdownOpen(false); setMobileMenuOpen(false); navigate('/profile'); }}>View Profile</button>
                    <button className="ghost-button dropdown-item" onClick={() => { setDropdownOpen(false); setMobileMenuOpen(false); navigate(user.userType === 'Avocat' ? '/avocat/dashboard' : user.role === 'admin' ? '/admin/dashboard' : '/client/dashboard'); }}>Dashboard</button>
                    <button className="ghost-button dropdown-item" onClick={() => { setDropdownOpen(false); setMobileMenuOpen(false); handleLogout(); }}>Logout</button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <button className=" ghost-button" onClick={() => { setMobileMenuOpen(false); navigate('/signup'); }}>Sign up</button>
              </>
            )}
          </div>
        </div>
      </div>
      <style>{`
        .hamburger {
          display: none;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          width: 38px;
          height: 38px;
          background: none;
          border: none;
          cursor: pointer;
          margin-left: 10px;
          z-index: 120;
        }
        .hamburger span {
          display: block;
          width: 26px;
          height: 3px;
          margin: 4px 0;
          background: #667eea;
          border-radius: 2px;
          transition: 0.3s;
        }
        .hamburger.open span:nth-child(1) {
          transform: translateY(7px) rotate(45deg);
        }
        .hamburger.open span:nth-child(2) {
          opacity: 0;
        }
        .hamburger.open span:nth-child(3) {
          transform: translateY(-7px) rotate(-45deg);
        }
        .nav-desktop {
          display: flex;
          align-items: center;
        }
        @media (max-width: 702px) {
          .hamburger {
            display: flex;
          }
          .nav-desktop {
            display: none;
            position: absolute;
            top: 60px;
            left: 0;
            width: 100vw;
            background: #fff;
            box-shadow: 0 8px 24px 0 rgba(31,38,135,0.10);
            border-radius: 0 0 18px 18px;
            flex-direction: column;
            align-items: stretch;
            padding: 18px 0 18px 0;
            z-index: 110;
            animation: fadeIn 0.18s;
          }
          .nav-desktop.nav-mobile-open {
            display: flex;
          }
          .nav-links {
            flex-direction: column;
            gap: 0;
            margin-bottom: 10px;
          }
          .nav-link {
            padding: 12px 0;
            border-radius: 0;
            font-size: 1.12rem;
            text-align: center;
          }
          .nav-actions {
            flex-direction: column;
            gap: 8px;
            margin: 0;
            align-items: stretch;
          }
        }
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
          background: #fff;
          box-shadow: 0 15px 30px rgba(0,0,0,0.08);
          border-radius: 15px;
          border: 1.5px solid #e9ecef;
          padding: 0 32px;
          position: relative;
        }
        .nav-logo {
          color: #667eea;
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
          gap: 30px;
          list-style: none;
          margin: 0;
          padding: 0;
        }
        .nav-link {
          color: #667eea;
          font-weight: 500;
          font-size: 1.08rem;
          text-decoration: none;
          padding: 6px 10px;
        transition: all 0.3s ease;
        }

        .nav-link:hover {
          background: #f8f9fa;
          color: #5a6fd8;
          border: 1px solid #5a6fd8;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
            border-radius: 8px;
            transform: scale(1.05);
        }
        .nav-actions {
          display: flex;
          gap: 10px;
          margin-left: 32px;
        }
          
        .ghost-button {
        background-color: transparent;
          border: none;
          border-radius: 16px;
          color: #667eea;
          font-size: 11px;
          font-weight: bold;
          padding: 10px 35px;
          letter-spacing: 1px;
          text-transform: uppercase;
          transition: all 0.3s ease;
          cursor: pointer;
        }
        .ghost-button:hover {
          background-color: transparent;
          border: 1px solid #667eea;
          transform: scale(1.05);
        }
        .dropdown {
          position: relative;
        }
        .dropdown-toggle {
          min-width: 120px;
        }
        .dropdown-menu {
          position: absolute;
          top: 110%;
          right: 0;
          border: 1.5px solid #e9ecef;
          border-radius: 12px;
          box-shadow: 0 8px 24px 0 rgba(31,38,135,0.10);
          min-width: 120px;
          z-index: 100;
          padding: 8px 0;
          display: flex;
          flex-direction: column;
          animation: fadeIn 0.18s;
        }
        .dropdown-item {
          text-align: left;
          width: 100%;
          border-radius: 8px;
          font-size: 0.7rem;
          padding: 10px 22px;
          margin: 0;
          border: none;
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-8px); }
          to { opacity: 1; transform: translateY(0); }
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
