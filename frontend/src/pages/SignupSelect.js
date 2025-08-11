import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useValidation } from '../hooks/useValidation';
import Navbar from '../components/Navbar';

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
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className={`container-auth mt-4  ${isSignUp ? 'right-panel-active' : ''}`}>
        {/* Sign Up Form */}
        <div className="form-container sign-up-container">
          <form className="auth-form" onSubmit={handleSignupSubmit} noValidate>
            <h1 className="auth-title">Create Account</h1>
            {error && isSignUp && (
              <div className="error-message">{error}</div>
            )}
            
            <div className="name-fields">
              <div className="input-group">
                <div className="field-error">{errors.firstName || ''}</div>
                <input
                  type="text"
                  name="firstName"
                  placeholder="First Name"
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
                  placeholder="Last Name"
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
                placeholder="Email"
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
                placeholder="Phone Number"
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
                placeholder="Password"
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
                placeholder="Confirm Password"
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
            <h1 className="auth-title">Juridika</h1>
            <p className="auth-subtitle">Sign into your account</p>
            
            {(loginError || (error && !isSignUp)) && (
              <div className="error-message">{loginError || error}</div>
            )}
            
            <div className="input-group">
              <div className="field-error">{errors.email || ''}</div>
              <input
                type="email"
                name="email"
                placeholder="Email address"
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
                placeholder="Password"
                value={loginData.password}
                onChange={handleLoginChange}
                className={errors.password ? 'error' : ''}
              />
            </div>
            
            <button type="submit" className="auth-button login-btn" disabled={loading}>
              {loading ? 'SIGNING IN...' : 'LOGIN'}
            </button>                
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
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .input-group {
          width: 100%;
          margin-bottom: 12px;
          display: flex;
          flex-direction: column;
        }
        .field-error {
          color: #dc3545;
          font-size: 11px;
          margin-bottom: 4px;
          margin-left: 4px;
          text-align: left;
          font-weight: 500;
          min-height: 14px;
          display: flex;
          align-items: center;
        }
        .container-auth {
      
          background-color: #fff;
          border-radius: 15px;
          box-shadow: 0 15px 30px rgba(0,0,0,0.1);
          position: relative;
          overflow: hidden;
          width: 1000px;
          max-width: 95%;
          min-height: 600px;
          margin: auto;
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
          background: linear-gradient(45deg, #667eea 0%, #764ba2 100%);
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
          padding: 0 50px;
          height: 100%;
          text-align: center;
        }

        .auth-title {
          font-weight: 700;
          margin: 0 0 12px 0;
          color: #333;
          font-size: 32px;
          letter-spacing: -0.5px;
        }

        .auth-subtitle {
          color: #888;
          font-size: 16px;
          margin-bottom: 35px;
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
          border: 1px solid #e9ecef;
          padding: 14px 18px;
          margin: 6px 0;
          width: 100%;
          border-radius: 8px;
          font-size: 15px;
          outline: none;
          transition: all 0.3s ease;
          color: #495057;
          min-height: 40px;
          box-sizing: border-box;
        }

        .auth-form input::placeholder {
          color: #adb5bd;
        }

        .auth-form input.error::placeholder {
          color: #dc3545;
          font-weight: 500;
        }

        .auth-form input:focus {
          border-color: #667eea;
          box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
          background-color: #fff;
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
          padding: 14px 18px;
          font-size: 15px;
          min-height: 40px;
        }

        .auth-button {
          border-radius: 10px;
          border: none;
          background-color: #333;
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
        }

        .auth-button.login-btn {
          background-color: #333;
        }

        .auth-button:hover {
          background-color: #222;
          transform: translateY(-2px);
          box-shadow: 0 5px 15px rgba(0,0,0,0.2);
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
          margin-top: 20px;
          color: #adb5bd;
          font-size: 11px;
        }

        .error-message {
          background-color: #dc3545;
          color: white;
          padding: 10px;
          border-radius: 5px;
          margin-bottom: 15px;
          font-size: 14px;
          width: 100%;
          text-align: center;
        }

        @media (max-width: 768px) {
          .container-auth {
            width: 100%;
            min-height: 600px;
            border-radius: 0;
          }
          
          .auth-form {
            padding: 0 30px;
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
            font-size: 26px;
          }
          
          .overlay-title {
            font-size: 24px;
          }
          
          .overlay-text {
            font-size: 14px;
          }
        }
      `}</style>
    </div>
  );
};

export default SignupSelect;
