import React from 'react';

const Footer = () => {
  return (
    <footer className="app-footer">
      <div className="footer-container">
        <p className="footer-text">&copy; {new Date().getFullYear()} Juridika. All rights reserved.</p>
        <nav className="footer-nav">
          <a href="/about" className="footer-link">About Us</a>
          <a href="/contact" className="footer-link">Contact</a>
          <a href="/privacy" className="footer-link">Privacy Policy</a>
        </nav>
      </div>

      <style jsx>{`
        .app-footer {
          margin-top: 30px;
          color: #667eea;
          text-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
          padding: 20px 0;
          text-align: center;
          background: rgba(255, 255, 255, 0.14);
          border-radius: 16px;
          box-shadow: 0 0 30px rgba(0, 0, 0, 0.1);
          backdrop-filter: blur(5.1px);
          -webkit-backdrop-filter: blur(5.1px);
        }
          

        .footer-container {
          max-width: 1000px;
          margin: 0 auto;
          padding: 0 20px;
        }

        .footer-text {
          margin: 0 0 10px;
          font-size: 14px;
        }

        .footer-nav {
          display: flex;
          justify-content: center;
          gap: 15px;
        }

        .footer-link {
          color: #667eea;
          text-decoration: none;
          font-size: 14px;
          transition: color 0.3s ease;
        }

        .footer-link:hover {
          color: #93c5fd;
        }
      `}</style>
    </footer>
  );
};

export default Footer;
