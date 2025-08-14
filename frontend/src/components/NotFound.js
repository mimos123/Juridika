import React from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from './Navbar';

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div className="not-found-page">
      <Navbar />
      
      <div className="not-found-container">
        <div className="not-found-content">
          {/* Animated 404 Text */}
          <div className="error-code">
            <span className="digit">4</span>
            <span className="digit-special">0</span>
            <span className="digit">4</span>
          </div>
  
          
          {/* Main Content */}
          <div className="error-content">
            <h1 className="error-title">Oops! Page Not Found</h1>            
            {/* Action Buttons */}
            <div className="action-buttons">
              <button 
                onClick={() => navigate('/')}
                className="btn-primary"
              >
                Back to Home
              </button>
            
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .not-found-page {
          min-height: 100vh;
          background: linear-gradient(106deg, rgba(237, 255, 254, 1) 0%, rgba(153, 207, 255, 1) 50%, rgba(255, 255, 255, 1) 100%);
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          overflow-x: hidden;
          overflow-y: hidden;
          position: relative;
        }

        .not-found-container {
          display: flex;
          align-items: center;
          justify-content: center;
          max-height: calc(100vh - 100px);
          padding: 40px 20px;
          position: relative;
        }

        .not-found-content {
          max-width: 800px;
          width: 100%;
          text-align: center;
          position: relative;
          z-index: 2;
          height: 80%;
        }

        .error-code {
          display: flex;
          justify-content: center;
          align-items: center;
          margin-bottom: 40px;
          gap: 20px;
        }

        .digit {
          font-size: 8rem;
          font-weight: 900;
          color: #1e40af;
          text-shadow: 0 8px 32px rgba(30, 64, 175, 0.3);
          animation: bounce 2s infinite;
          transition: all 0.3s ease;
        }

       
        .digit-special {
          font-size: 10rem;
          font-weight: 900;
          background: linear-gradient(135deg, #3b82f6, #60a5fa, #93c5fd);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          text-shadow: 0 8px 32px rgba(59, 130, 246, 0.4);
          animation: pulse 2s infinite;
          position: relative;
        }

        .digit-special::before {
          content: '';
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 120%;
          height: 120%;
          background: radial-gradient(circle, rgba(59, 130, 246, 0.1) 0%, transparent 70%);
          border-radius: 50%;
          animation: ripple 3s infinite;
        }
        .error-content {
          background: rgba(255, 255, 255, 0.9);
          backdrop-filter: blur(20px);
          border-radius: 32px;
          padding: 60px 40px;
          box-shadow: 0 25px 50px rgba(0, 0, 0, 0.1), 0 8px 16px rgba(0, 0, 0, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.3);
          margin-bottom: 10px;
          animation: slideUp 1s ease-out;
        }

        .error-title {
          font-size: 3rem;
          font-weight: 800;
          color: #1e293b;
          margin-bottom: 20px;
          line-height: 1.2;
          background: linear-gradient(135deg, #1e40af, #3b82f6);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .error-description {
          font-size: 1.25rem;
          color: #64748b;
          line-height: 1.6;
          margin-bottom: 40px;
          max-width: 600px;
          margin-left: auto;
          margin-right: auto;
        }

        .action-buttons {
          display: flex;
          gap: 20px;
          justify-content: center;
          margin-bottom: 50px;
          flex-wrap: wrap;
        }

        .btn-primary {
          background: linear-gradient(135deg, #3b82f6, #60a5fa);
          color: white;
          border: none;
          padding: 18px 36px;
          border-radius: 16px;
          font-size: 1.1rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 8px 24px rgba(59, 130, 246, 0.3);
          position: relative;
          overflow: hidden;
        }

        .btn-primary::before {
          content: '';
          position: absolute;
          top: 0;
          left: -100%;
          width: 100%;
          height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
          transition: left 0.5s;
        }

        .btn-primary:hover::before {
          left: 100%;
        }

        .btn-primary:hover {
          transform: translateY(-3px);
          box-shadow: 0 12px 32px rgba(59, 130, 246, 0.4);
        }

        .btn-secondary {
          background: transparent;
          color: #3b82f6;
          border: 2px solid #3b82f6;
          padding: 16px 34px;
          border-radius: 16px;
          font-size: 1.1rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .btn-secondary:hover {
          background: #3b82f6;
          color: white;
          transform: translateY(-3px);
          box-shadow: 0 8px 24px rgba(59, 130, 246, 0.3);
        }

        .help-links {
          border-top: 1px solid rgba(148, 163, 184, 0.2);
          padding-top: 30px;
        }

        .help-text {
          color: #64748b;
          font-size: 1rem;
          margin-bottom: 20px;
          font-weight: 500;
        }

        .links-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
          gap: 15px;
          max-width: 500px;
          margin: 0 auto;
        }

        .help-link {
          background: rgba(59, 130, 246, 0.05);
          border: 1px solid rgba(59, 130, 246, 0.1);
          border-radius: 12px;
          padding: 15px 10px;
          text-decoration: none;
          color: #3b82f6;
          font-weight: 500;
          transition: all 0.3s ease;
          cursor: pointer;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
        }

        .help-link:hover {
          background: rgba(59, 130, 246, 0.1);
          transform: translateY(-2px);
          border-color: rgba(59, 130, 246, 0.3);
        }

        .help-icon {
          font-size: 1.5rem;
        }

        .illustration {
          position: relative;
          margin-top: 20px;
          height: 200px;
          display: flex;
          align-items: center;
          justify-content: center;
          opacity: 0.8;
        }

        .gavel {
          position: relative;
          animation: swing 3s ease-in-out infinite;
        }

        .gavel-handle {
          width: 8px;
          height: 80px;
          background: linear-gradient(135deg, #8b4513, #a0522d);
          border-radius: 4px;
          position: relative;
        }

        .gavel-head {
          width: 40px;
          height: 25px;
          background: linear-gradient(135deg, #8b4513, #a0522d);
          border-radius: 8px;
          position: absolute;
          top: -12px;
          left: -16px;
          box-shadow: 0 4px 12px rgba(139, 69, 19, 0.3);
        }

        .papers {
          position: absolute;
          left: 80px;
          top: 20px;
        }

        .paper {
          width: 60px;
          height: 80px;
          background: white;
          border-radius: 4px;
          position: absolute;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
          border: 1px solid #e2e8f0;
        }

        .paper-1 {
          transform: rotate(-10deg);
          z-index: 3;
        }

        .paper-2 {
          transform: rotate(5deg);
          left: 15px;
          top: 10px;
          z-index: 2;
        }

        .paper-3 {
          transform: rotate(-5deg);
          left: 30px;
          top: 20px;
          z-index: 1;
        }

        @keyframes bounce {
          0%, 20%, 50%, 80%, 100% {
            transform: translateY(0);
          }
          40% {
            transform: translateY(-10px);
          }
          60% {
            transform: translateY(-5px);
          }
        }

        @keyframes pulse {
          0%, 100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.05);
          }
        }

        @keyframes ripple {
          0% {
            transform: translate(-50%, -50%) scale(0);
            opacity: 1;
          }
          100% {
            transform: translate(-50%, -50%) scale(1);
            opacity: 0;
          }
        }

        @keyframes float {
          0%, 100% {
            transform: translateY(0) rotate(0deg);
          }
          33% {
            transform: translateY(-20px) rotate(5deg);
          }
          66% {
            transform: translateY(-10px) rotate(-5deg);
          }
        }

        @keyframes slideUp {
          0% {
            transform: translateY(50px);
            opacity: 0;
          }
          100% {
            transform: translateY(0);
            opacity: 1;
          }
        }

        @keyframes swing {
          0%, 100% {
            transform: rotate(0deg);
          }
          25% {
            transform: rotate(15deg);
          }
          75% {
            transform: rotate(-15deg);
          }
        }

        @media (max-width: 768px) {
          .error-code {
            gap: 10px;
            margin-bottom: 30px;
          }

          .digit {
            font-size: 5rem;
          }

          .digit-special {
            font-size: 6rem;
          }

          .error-content {
            padding: 40px 20px;
          }

          .error-title {
            font-size: 2rem;
          }

          .error-description {
            font-size: 1.1rem;
          }

          .action-buttons {
            flex-direction: column;
            align-items: center;
          }

          .btn-primary, .btn-secondary {
            width: 100%;
            max-width: 280px;
          }

          .floating-elements {
            display: none;
          }

          .illustration {
            height: 150px;
          }

          .links-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (max-width: 480px) {
          .error-code {
            gap: 5px;
          }

          .digit {
            font-size: 4rem;
          }

          .digit-special {
            font-size: 5rem;
          }

          .error-title {
            font-size: 1.75rem;
          }

          .error-content {
            padding: 30px 15px;
          }
        }
      `}</style>
    </div>
  );
};

export default NotFound;
