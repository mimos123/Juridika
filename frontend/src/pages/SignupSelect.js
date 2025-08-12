import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useValidation } from '../hooks/useValidation';
import Logo from '../components/Logo';

const SignupSelect = () => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [signupData, setSignupData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
  });
  
  const { 
    errors, 
    validateField, 
    validatePasswordMatch, 
    clearError: clearValidationError, 
    
  } = useValidation();
  
  const [loginError, setLoginError] = useState('');
  
  const { login, signupClient, loading, error, clearError } = useAuth();
  const navigate = useNavigate();

  const handleLoginChange = (e) => {
    const { name, value } = e.target;
    setLoginData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) clearValidationError(name);
    if (error) clearError();
    if (loginError) setLoginError('');
  };

  const handleSignupChange = (e) => {
    const { name, value } = e.target;
    setSignupData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) clearValidationError(name);
    if (error) clearError();
  };

  const validateLogin = () => {
    let isValid = true;
    if (!validateField('email', loginData.email, { required: true, type: 'email' })) isValid = false;
    if (!validateField('password', loginData.password, { required: true, type: 'password' })) isValid = false;
    return isValid;
  };

  const validateSignup = () => {
    let isValid = true;
    if (!validateField('firstName', signupData.firstName, { required: true, type: 'text' })) isValid = false;
    if (!validateField('lastName', signupData.lastName, { required: true, type: 'text' })) isValid = false;
    if (!validateField('email', signupData.email, { required: true, type: 'email' })) isValid = false;
    if (!validateField('password', signupData.password, { required: true, type: 'password' })) isValid = false;
    if (!validatePasswordMatch(signupData.password, signupData.confirmPassword)) isValid = false;
    if (!validateField('phone', signupData.phone, { required: true, type: 'phone' })) isValid = false;
    return isValid;
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (!validateLogin()) return;
    
    setLoginError('');
    
    try {
      // Remove userType to let backend auto-detect user type
      const response = await login(loginData);
      
      // Navigate based on user type and role returned from backend
      if (response.user.userType === 'Client') {
        if (response.user.role === 'admin') {
          navigate('/admin/dashboard');
        } else {
          navigate('/client/dashboard');
        }
      } else if (response.user.userType === 'Avocat') {
        navigate('/avocat/dashboard');
      }
    } catch (err) {
      // Provide more specific error messages
      if (err.message && err.message.includes('password')) {
        setLoginError('Incorrect password. Please try again.');
      } else if (err.message && err.message.includes('email')) {
        setLoginError('Email not found. Please check your email address.');
      } else if (err.message && (err.message.includes('credentials') || err.message.includes('Invalid'))) {
        setLoginError('Email or password is incorrect.');
      } else {
        setLoginError('Login failed. Please check your email and password.');
      }
    }
  };

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    if (!validateSignup()) return;
    try {
      await signupClient({
        fullName: `${signupData.firstName} ${signupData.lastName}`,
        email: signupData.email,
        password: signupData.password,
        phone: signupData.phone,
      });
      navigate('/client/dashboard');
    } catch (err) {
      // error handled by context
    }
  };

  return (
    <div className="auth-page">
    
      <div className="auth-background">
        <div className={`container-auth ${isSignUp ? 'right-panel-active' : ''}`}>
        {/* Sign Up Form */}
        <div className="form-container sign-up-container">
          <form className="auth-form" onSubmit={handleSignupSubmit} noValidate>
            <h1 className="auth-title">Create Account</h1>
            {error && isSignUp && (
              <div className="error-message">{error}</div>
            )}
            
            <p className="required-note">Fields marked with <span className="required-mark">*</span> are required.</p>

            <div className="name-fields">
              <div className="input-group">
                <div className="field-error">{errors.firstName || ''}</div>
                <input
                  type="text"
                  name="firstName"
                  id="firstName"
                  placeholder="First Name *"
                  value={signupData.firstName}
                  onChange={handleSignupChange}
                  className={errors.firstName ? 'error' : ''}
                />
              </div>
              <div className="input-group">
                <div className="field-error">{errors.lastName || ''}</div>
                <input
                  type="text"
                  name="lastName"
                  id="lastName"
                  placeholder="Last Name *"
                  value={signupData.lastName}
                  onChange={handleSignupChange}
                  className={errors.lastName ? 'error' : ''}
                />
              </div>
            </div>
            <div className="input-group">
              <div className="field-error">{errors.email || ''}</div>
              <input
                type="email"
                name="email"
                id="email"
                placeholder="Email *"
                value={signupData.email}
                onChange={handleSignupChange}
                className={errors.email ? 'error' : ''}
              />
            </div>
            <div className="input-group">
              <div className="field-error">{errors.phone || ''}</div>
              <input
                type="tel"
                name="phone"
                id="phone"
                placeholder="Phone Number *"
                value={signupData.phone}
                onChange={handleSignupChange}
                className={errors.phone ? 'error' : ''}
              />
            </div>
            <div className="input-group">
              <div className="field-error">{errors.password || ''}</div>
              <input
                type="password"
                name="password"
                id="password"
                placeholder="Password *"
                value={signupData.password}
                onChange={handleSignupChange}
                className={errors.password ? 'error' : ''}
              />
            </div>
            <div className="input-group">
              <div className="field-error">{errors.confirmPassword || ''}</div>
              <input
                type="password"
                name="confirmPassword"
                id="confirmPassword"
                placeholder="Confirm Password *"
                value={signupData.confirmPassword}
                onChange={handleSignupChange}
                className={errors.confirmPassword ? 'error' : ''}
              />
            </div>
            
            <button type="submit" className="auth-button" disabled={loading}>
              {loading ? 'Creating...' : 'Sign Up'}
            </button>
          </form>
        </div>

        {/* Sign In Form */}
        <div className="form-container sign-in-container">
          <form className="auth-form" onSubmit={handleLoginSubmit} noValidate>
          
              <Logo className='flex' /> <h1 className="auth-title">Juridika</h1>
            <p className="auth-subtitle">Sign into your account</p>
            
            {(loginError || (error && !isSignUp)) && (
              <div className="error-message">{loginError || error}</div>
            )}
            
            <div className="input-group">
              <div className="field-error">{errors.email || ''}</div>
              <input
                type="email"
                name="email"
                id="email"
                placeholder="Email address *"
                value={loginData.email}
                onChange={handleLoginChange}
                className={errors.email ? 'error' : ''}
              />
            </div>
            <div className="input-group">
              <div className="field-error">{errors.password || ''}</div>
              <input
                type="password"
                name="password"
                id="password"
                placeholder="Password *"
                value={loginData.password}
                onChange={handleLoginChange}
                className={errors.password ? 'error' : ''}
              />
            </div>
            
            <button type="submit" className="auth-button login-btn" disabled={loading}>
              {loading ? 'SIGNING IN...' : 'LOGIN'}
            </button>  
              <div className="auth-links">
                <Link to="/" className="auth-link">
                  ← Back to Home
                </Link>
              </div>              
            <div className="terms">
              <span>Terms of use. Privacy policy</span>
            </div>
          </form>
        </div>

        {/* Overlay Container */}
        <div className="overlay-container">
          <div className="overlay">
            <div className="overlay-panel overlay-left">
              <h1 className="overlay-title">Welcome Back!</h1>
              <p className="overlay-text">
                To keep connected with us please login with your personal info
              </p>
              <button 
                className="ghost-button" 
                onClick={() => setIsSignUp(false)}
              >
                Sign In
              </button>
              <a 
                href="/signup/avocat" 
                className="ghost-button lawyer-button"
                style={{ marginTop: '15px', textDecoration: 'none' }}
              >
                Join as Lawyer
              </a>
                <a href="/" className="ghost-button"
                 style={{ marginTop: '15px', textDecoration: 'none' }}>
                   Back to Home
               </a>

            </div>
            <div className="overlay-panel overlay-right">
              <h1 className="overlay-title">Hello!</h1>
              <p className="overlay-text">
                Enter your personal details and start your legal journey with Us
              </p>
              <button 
                className="ghost-button" 
                onClick={() => setIsSignUp(true)}
              >
                Sign Up as Client
              </button>
              <a
                href="/signup/avocat"
                className="ghost-button"
                style={{ marginTop: '15px', textDecoration: 'none' }}
              >
                Join as Lawyer
              </a>
                 
                <a href="/" className="ghost-button"
                 style={{ marginTop: '15px', textDecoration: 'none' }}>
                   Back to Home
               </a>
            </div>
          </div>
        </div>
      </div>
      </div>

      <style jsx>{`
        .auth-page {
          min-height: 100vh;
          background: #edfffe;
          background: linear-gradient(106deg,rgba(237, 255, 254, 1) 0%, rgba(153, 207, 255, 1) 50%, rgba(255, 255, 255, 1) 100%);
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          overflow-x: hidden;
        }

        .auth-background {
          min-height: calc(100vh - 80px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 40px 20px;
          position: relative;
        }

        .auth-background::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.05'%3E%3Ccircle cx='30' cy='30' r='1'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E") repeat;
        }
        .input-group {
          width: 100%;
          margin-bottom: 8px;
          display: flex;
          flex-direction: column;
        }
        .field-error {
          color: #dc3545;
          font-size: 11px;
          margin-bottom: 3px;
          margin-left: 4px;
          text-align: left;
          font-weight: 500;
          min-height: 14px;
          display: flex;
          align-items: center;
        }
        .container-auth {
          background-color: rgba(255, 255, 255, 0.95);
          border-radius: 24px;
          box-shadow: 0 25px 50px rgba(0, 0, 0, 0.1), 0 8px 16px rgba(0, 0, 0, 0.05);
          position: relative;
          overflow: hidden;
          width: 1000px;
          max-width: 95%;
          min-height:647px;
          margin: auto;
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.2);
          z-index: 2;
          overflow: hidden;
        }

        .form-container {
          position: absolute;
          top: 0;
          height: 100%;
          transition: all 0.6s ease-in-out;
        }

        .sign-in-container {
          left: 0;
          width: 50%;
          z-index: 2;
        }

        .container-auth.right-panel-active .sign-in-container {
          transform: translateX(100%);
        }

        .sign-up-container {
          left: 0;
          width: 50%;
          opacity: 0;
          z-index: 1;
        }

        .container-auth.right-panel-active .sign-up-container {
          transform: translateX(100%);
          opacity: 1;
          z-index: 5;
          animation: show 0.6s;
        }

        @keyframes show {
          0%, 49.99% {
            opacity: 0;
            z-index: 1;
          }
          50%, 100% {
            opacity: 1;
            z-index: 5;
          }
        }

        .overlay-container {
          position: absolute;
          top: 0;
          left: 50%;
          width: 50%;
          height: 100%;
          overflow: hidden;
          transition: transform 0.6s ease-in-out;
          z-index: 100;
        }

        .container-auth.right-panel-active .overlay-container {
          transform: translateX(-100%);
        }

        .overlay {
          background: linear-gradient(135deg, #3b82f6 20%, #60a5fa 90%, #93c5fd 100%);
          background-repeat: no-repeat;
          background-size: cover;
          background-position: 0 0;
          color: #FFFFFF;
          position: relative;
          left: -100%;
          height: 100%;
          width: 200%;
          transform: translateX(0);
          transition: transform 0.6s ease-in-out;
        }

        .container-auth.right-panel-active .overlay {
          transform: translateX(50%);
        }

        .overlay-panel {
          position: absolute;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-direction: column;
          padding: 0 40px;
          text-align: center;
          top: 0;
          height: 100%;
          width: 50%;
          transform: translateX(0);
          transition: transform 0.6s ease-in-out;
        }

        .overlay-left {
          transform: translateX(-20%);
        }

        .container-auth.right-panel-active .overlay-left {
          transform: translateX(0);
        }

        .overlay-right {
          right: 0;
          transform: translateX(0);
        }

        .container-auth.right-panel-active .overlay-right {
          transform: translateX(20%);
        }

        .auth-form {
          background-color: #FFFFFF;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-direction: column;
          padding: 20px 40px;
          height: 100%;
          text-align: center;
          overflow-y: auto;
        }

        .auth-title {
          font-weight: 700;
          margin: 0 0 8px 0;
          color: #333;
          font-size: 28px;
          letter-spacing: -0.5px;
        }

        .auth-subtitle {
          color: #888;
          font-size: 14px;
          margin-bottom: 25px;
          font-weight: 400;
        }

        .overlay-title {
          font-weight: bold;
          margin: 0 0 12px 0;
          font-size: 28px;
        }

        .overlay-text {
          font-size: 15px;
          font-weight: 100;
          line-height: 22px;
          letter-spacing: 0.5px;
          margin: 20px 0 30px;
        }

        .auth-form input {
          background-color: #f8f9fa;
          border: 2px solid #f1f5f9;
          padding: 14px 18px;
          margin: 4px 0;
          width: 100%;
          border-radius: 12px;
          font-size: 15px;
          outline: none;
          transition: all 0.3s ease;
          color: #1e293b;
          min-height: 40px;
          box-sizing: border-box;
        }

        .auth-form input::placeholder {
          color: #94a3b8;
        }

        .auth-form input.error::placeholder {
          color: #dc3545;
          font-weight: 500;
        }

        .auth-form input:focus {
          border-color: #3b82f6;
          box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.1), 0 2px 8px rgba(0, 0, 0, 0.1);
          background-color: #fff;
          transform: translateY(-1px);
        }

        .auth-form input.error {
          border: 2px solid #dc3545;
          background-color: #f8d7da;
        }

        .name-fields {
          display: flex;
          gap: 15px;
          width: 100%;
        }

        .name-fields .input-group {
          flex: 1;
        }

        .name-fields input {
          width: 100%;
          padding: 12px 16px;
          font-size: 14px;
          min-height: 36px;
        }

        .auth-button {
          border-radius: 12px;
          border: none;
          background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
          color: #FFFFFF;
          font-size: 15px;
          font-weight: 600;
          padding: 16px 40px;
          letter-spacing: 0.5px;
          text-transform: uppercase;
          transition: all 0.3s ease;
          cursor: pointer;
          margin: 20px 0 15px 0;
          width: 100%;
          box-shadow: 0 4px 16px rgba(59, 130, 246, 0.3), 0 2px 4px rgba(0, 0, 0, 0.1);
        }

        .auth-button.login-btn {
          background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
        }

        .auth-button:hover {
          background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%);
          transform: translateY(-2px);
          box-shadow: 0 8px 24px rgba(59, 130, 246, 0.4), 0 4px 8px rgba(0, 0, 0, 0.15);
        }

        .auth-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
          transform: none;
        }

        .ghost-button {
          background-color: transparent;
          border-color: #FFFFFF;
          border: 1px solid #FFFFFF;
          border-radius: 16px;
          color: #FFFFFF;
          font-size: 11px;
          font-weight: bold;
          padding: 10px 35px;
          letter-spacing: 1px;
          text-transform: uppercase;
          transition: all 0.3s ease;
          cursor: pointer;
        }

        .ghost-button:hover {
          background-color: #FFFFFF;
          color: #667eea;
          transform: scale(1.05);
        }

        .lawyer-button {
          display: inline-block;
          background-color: transparent;
          border: 1px solid #FFFFFF;
          border-radius: 16px;
          color: #FFFFFF;
          font-size: 11px;
          font-weight: bold;
          padding: 10px 35px;
          letter-spacing: 1px;
          text-transform: uppercase;
          transition: all 0.3s ease;
          cursor: pointer;
          text-align: center;
        }

        .lawyer-button:hover {
          background-color: #FFFFFF;
          color: #667eea;
          transform: scale(1.05);
          text-decoration: none;
        }

        .forgot-password {
          color: #888;
          font-size: 13px;
          text-decoration: none;
          background: none;
          border: none;
          cursor: pointer;
          margin: 8px 0;
          transition: color 0.3s ease;
        }

        .forgot-password:hover {
          color: #667eea;
        }

        .lawyer-link {
          margin: 15px 0;
          width: 100%;
        }

        .lawyer-signup-link {
          color: #667eea;
          text-decoration: none;
          font-weight: 500;
          font-size: 13px;
          transition: all 0.3s ease;
        }

        .lawyer-signup-link:hover {
          color: #5a6fd8;
          text-decoration: underline;
        }

        .terms {
          margin-top: 10px;
          color: #adb5bd;
          font-size: 10px;
        }

        .error-message {
          background-color: #dc3545;
          color: white;
          padding: 8px 12px;
          border-radius: 5px;
          margin-bottom: 10px;
          font-size: 13px;
          width: 100%;
          text-align: center;
        }

        .required-note {
          font-size: 12px;
          color: #888;
          margin-bottom: 5px;
        }

        .required-mark {
          color: #dc3545;
          font-weight: bold;
        }

        .field-label {
          font-size: 14px;
          font-weight: 600;
          color: #374151;
          margin-bottom: 5px;
        }

        @media (max-width: 768px) {
          .container-auth {
            width: 100%;
            min-height: 650px;
            border-radius: 0;
          }
          
          .auth-form {
            padding: 15px 25px;
          }
          
          .overlay-panel {
            padding: 0 20px;
          }
          
          .name-fields {
            flex-direction: column;
          }
          
          .name-fields input {
            width: 100%;
          }

          .auth-title {
            font-size: 24px;
          }
          
          .overlay-title {
            font-size: 22px;
          }
          
          .overlay-text {
            font-size: 13px;
          }
        }
      `}</style>
    </div>
  );
};

export default SignupSelect;
