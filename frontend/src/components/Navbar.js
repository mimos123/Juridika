import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Logo from './Logo';

const Navbar = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currentLanguage, setCurrentLanguage] = useState('EN');
  const [languageDropdownOpen, setLanguageDropdownOpen] = useState(false);
  const dropdownRef = useRef();

  const languages = [
    { code: 'EN', name: 'English', flag: '🇺🇸' },
    { code: 'FR', name: 'Français', flag: '🇫🇷' },
    { code: 'AR', name: 'العربية', flag: '🇹🇳' }
  ];

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
        setLanguageDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const loadGoogleTranslate = (targetLang) => {
    // Set up callback first
    window.googleTranslateElementInit = () => {
      try {
        new window.google.translate.TranslateElement({
          pageLanguage: 'en',
          includedLanguages: 'fr,ar',
          layout: window.google.translate.TranslateElement.InlineLayout.SIMPLE,
          autoDisplay: false,
          multilanguagePage: true
        }, 'google_translate_element');
        
        // Trigger translation after initialization
        setTimeout(() => {
          initiateTranslation(targetLang);
        }, 1000);
      } catch (error) {
        console.error('Error initializing Google Translate:', error);
        // Fallback: try direct URL method without reload
        window.location.hash = `#googtrans(en|${targetLang})`;
      }
    };
    
    // Only load script if not already loaded
    if (!document.getElementById('google-translate-script')) {
      const script = document.createElement('script');
      script.id = 'google-translate-script';
      script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
      script.onerror = () => {
        console.error('Failed to load Google Translate script');
        // Fallback method without reload
        window.location.hash = `#googtrans(en|${targetLang})`;
      };
      document.head.appendChild(script);
    } else {
      // Script already loaded, just initialize
      if (window.googleTranslateElementInit) {
        window.googleTranslateElementInit();
      }
    }
  };

  const initiateTranslation = (targetLang) => {
    // Method 1: Use Google Translate URL hash
    window.location.hash = `#googtrans(en|${targetLang})`;
    
    // Method 2: Try to find and trigger Google Translate select
    setTimeout(() => {
      const selectElement = document.querySelector('.goog-te-combo');
      if (selectElement) {
        selectElement.value = targetLang;
        selectElement.dispatchEvent(new Event('change'));
      }
    }, 500);
    
    // Method 3: Check if translation is working, only reload as last resort
    setTimeout(() => {
      const selectElement = document.querySelector('.goog-te-combo');
      if (!selectElement && !window.location.hash.includes('googtrans')) {
        // Only reload if absolutely necessary and not already translated
        console.log('Translation failed, trying page reload as last resort');
        window.location.href = window.location.href.split('#')[0] + `#googtrans(en|${targetLang})`;
        window.location.reload();
      }
    }, 3000);
  };

  const translateToLanguage = (targetLang) => {
    console.log(`Translating to ${targetLang}...`);
    
    try {
      if (targetLang === 'en') {
        // Reset to original language
        localStorage.setItem('selectedLanguage', 'EN');
        const currentHash = window.location.hash;
        if (currentHash.includes('googtrans')) {
          window.location.hash = '';
          // Only reload if we were actually translated
          if (document.querySelector('.goog-te-combo')) {
            window.location.reload();
          }
        }
        return;
      }
      
      // Save the translation preference
      localStorage.setItem('selectedLanguage', targetLang.toUpperCase());
      
      // Set the Google Translate hash
      window.location.hash = `#googtrans(en|${targetLang})`;
      
      // Load Google Translate if not already loaded
      if (!window.google || !window.google.translate) {
        loadGoogleTranslate(targetLang);
      } else {
        // Use existing Google Translate
        initiateTranslation(targetLang);
      }
    } catch (error) {
      console.error('Translation error:', error);
      // Fallback: simple URL method without reload
      window.location.hash = `#googtrans(en|${targetLang})`;
    }
  };

  // Load saved language preference and hide Google Translate bar
  useEffect(() => {
    const savedLanguage = localStorage.getItem('selectedLanguage') || 'EN';
    setCurrentLanguage(savedLanguage);
    
    // Only apply saved translation if not English and not already translated
    if (savedLanguage !== 'EN' && !window.location.hash.includes('googtrans')) {
      setTimeout(() => {
        translateToLanguage(savedLanguage.toLowerCase());
      }, 1000);
    }

    // Hide Google Translate bar and elements
    const hideGoogleTranslateBar = () => {
      const style = document.createElement('style');
      style.innerHTML = `
        .goog-te-banner-frame,
        .goog-te-banner-frame.skiptranslate,
        .goog-te-gadget-icon,
        .goog-te-menu-value span:first-child,
        #google_translate_element .goog-te-gadget-simple .goog-te-menu-value span:first-child {
          display: none !important;
        }
        
        body {
          top: 0 !important;
          position: static !important;
        }
        
        .goog-te-banner-frame.skiptranslate {
          display: none !important;
        }
        
        body.goog-te-hl {
          top: 0 !important;
        }
        
        .goog-te-gadget-simple {
          background-color: transparent !important;
          border: none !important;
          font-size: 0 !important;
        }
        
        .goog-te-gadget-simple .goog-te-menu-value {
          color: transparent !important;
        }
        
        .goog-te-gadget .goog-te-combo {
          margin: 0 !important;
          padding: 0 !important;
          background: transparent !important;
          border: none !important;
          font-size: 0 !important;
          width: 0 !important;
          height: 0 !important;
          position: absolute !important;
          left: -9999px !important;
        }
      `;
      style.id = 'hide-google-translate-bar';
      
      if (!document.getElementById('hide-google-translate-bar')) {
        document.head.appendChild(style);
      }
    };

    hideGoogleTranslateBar();
    
    // Check for Google Translate bar periodically and hide it
    const intervalId = setInterval(() => {
      const banner = document.querySelector('.goog-te-banner-frame');
      if (banner) {
        banner.style.display = 'none';
      }
      
      const body = document.body;
      if (body.style.top && body.style.top !== '0px') {
        body.style.top = '0px';
        body.style.position = 'static';
      }
    }, 1000); // Reduced frequency

    return () => clearInterval(intervalId);
  }, [translateToLanguage]);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/');
    } catch (error) {
      navigate('/');
    }
  };

  const selectLanguage = (langCode) => {
    setCurrentLanguage(langCode);
    setLanguageDropdownOpen(false);
    
    // Save language preference
    localStorage.setItem('selectedLanguage', langCode);
    
    // Trigger translation
    if (langCode === 'EN') {
      translateToLanguage('en');
    } else if (langCode === 'FR') {
      translateToLanguage('fr');
    } else if (langCode === 'AR') {
      translateToLanguage('ar');
    }
  };


  return (
    <nav className="nav-glass">
      <div className="nav-inner">
        {/* Logo/Brand */}
      <Logo/>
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
            {/* Translation Button with Dropdown */}
            <div className="language-dropdown">
              <button 
                className="translate-button" 
                onClick={() => setLanguageDropdownOpen(!languageDropdownOpen)}
                title="Select Language"
              >
                <span className="translate-icon">🌐</span>
                <span className="translate-text">{currentLanguage}</span>
                <span className="dropdown-arrow">▼</span>
              </button>
              
              {languageDropdownOpen && (
                <div className="language-menu">
                  {languages.map(lang => (
                    <button
                      key={lang.code}
                      className={`language-item ${currentLanguage === lang.code ? 'active' : ''}`}
                      onClick={() => selectLanguage(lang.code)}
                    >
                      <span className="language-flag">{lang.flag}</span>
                      <span className="language-name">{lang.name}</span>
                      <span className="language-code">{lang.code}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
            
            {/* Hidden Google Translate Element */}
            <div id="google_translate_element" style={{ display: 'none' }}></div>
            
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
          width: 30px;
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
            
            width: -webkit-fill-available;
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
          
          .language-dropdown {
            order: -1;
            margin-bottom: 10px;
            align-self: center;
          }
          
          .translate-button {
            border-radius: 12px;
            padding: 12px 20px;
            font-size: 12px;
            min-width: 120px;
          }
          
          .language-menu {
            right: auto;
            left: 50%;
            transform: translateX(-50%);
            min-width: 200px;
          }
        }
        .nav-glass {
          width: 100vw;
          display: flex;
          justify-content: center;
          align-items: flex-start;
          position: sticky;
          z-index: 12;
        }
        .nav-inner {
          width: 95vw;
          max-width: 1100px;
          min-height: 60px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          background: transparent;
          backdrop-filter: blur(10px);
          box-shadow: 0 15px 30px rgba(0,0,0,0.08);
          border-radius: 3px;
          border: 1.5px solid #e9ecef;
          padding: 0 32px;
          position: sticky;
        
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
          gap: 15px;
          list-style: none;
          margin: 0;
          padding: 0;
        }
        .nav-link {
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
          background-color: white;
          border: 1px solid #667eea;
          transform: scale(1.05);
        }
        
        .translate-button {
          background: linear-gradient(135deg, #667eea, #764ba2);
          border: none;
          border-radius: 20px;
          color: white;
          font-size: 11px;
          font-weight: bold;
          padding: 8px 16px;
          letter-spacing: 0.5px;
          text-transform: uppercase;
          transition: all 0.3s ease;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 6px;
          box-shadow: 0 2px 8px rgba(102, 126, 234, 0.3);
          min-width: 80px;
          justify-content: center;
          position: relative;
        }
        
        .translate-button:hover {
          background: linear-gradient(135deg, #5a6fd8, #6a5acd);
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
        }
        
        .translate-icon {
          font-size: 14px;
          animation: rotate 2s infinite linear;
        }
        
        .translate-text {
          font-size: 10px;
          font-weight: 700;
        }
        
        .dropdown-arrow {
          font-size: 8px;
          transition: transform 0.3s ease;
        }
        
        .language-dropdown {
          position: relative;
        }
        
        .language-menu {
          position: absolute;
          top: 110%;
          right: 0;
          background: white;
          border: 2px solid #e9ecef;
          border-radius: 12px;
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
          min-width: 180px;
          z-index: 1000;
          overflow: hidden;
          animation: fadeIn 0.2s ease;
        }
        
        .language-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 16px;
          background: none;
          border: none;
          width: 100%;
          cursor: pointer;
          transition: background-color 0.2s ease;
          font-size: 13px;
          text-align: left;
        }
        
        .language-item:hover {
          background-color: #f8f9fa;
        }
        
        .language-item.active {
          background-color: #667eea;
          color: white;
        }
        
        .language-flag {
          font-size: 16px;
        }
        
        .language-name {
          flex: 1;
          font-weight: 500;
          color: inherit;
        }
        
        .language-code {
          font-size: 11px;
          font-weight: 700;
          opacity: 0.7;
          text-transform: uppercase;
        }
        
        .language-item.active .language-name,
        .language-item.active .language-code {
          color: white;
        }
        
        @keyframes rotate {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        
        .translate-button:hover .translate-icon {
          animation-duration: 0.5s;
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
