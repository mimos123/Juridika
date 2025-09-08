import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useValidation } from '../hooks/useValidation';
import Logo from '../components/Logo';
import IconCourthouse from '../components/IconCourthouse';
import FormInput from '../components/FormInput';
import './SignupSelect.css';
import SignupAvocat from './SignupAvocat';

const SignupSelect = () => {
  // currentForm: 'signin' | 'signup' | 'lawyer'
  const [currentForm, setCurrentForm] = useState('signin');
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
  const signupFirstRef = useRef(null);
  const loginEmailRef = useRef(null);

  const handleLoginChange = (e) => {
    const { name, value } = e.target;
    setLoginData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) clearValidationError(name);
    if (error) clearError();
    if (loginError) setLoginError('');
  };

  useEffect(() => {
    // Manage focus when switching between forms
    if (currentForm === 'signup') {
      signupFirstRef.current?.focus();
    } else if (currentForm === 'signin') {
      loginEmailRef.current?.focus();
    }
  }, [currentForm]);

  const handleSignupChange = (e) => {
    const { name, value } = e.target;
    
    // Special handling for phone number formatting
    if (name === 'phone') {
      let formattedPhone = value;
      
      // Remove any non-digit characters except +
      formattedPhone = formattedPhone.replace(/[^\d+]/g, '');
      
      // If user starts typing numbers without +216, add it
      if (formattedPhone && !formattedPhone.startsWith('+216')) {
        if (formattedPhone.startsWith('216')) {
          formattedPhone = '+' + formattedPhone;
        } else if (/^\d/.test(formattedPhone)) {
          formattedPhone = '+216' + formattedPhone;
        }
      }
      
      // Limit to +216 + 8 digits maximum
      if (formattedPhone.startsWith('+216')) {
        const digits = formattedPhone.substring(4);
        if (digits.length > 8) {
          formattedPhone = '+216' + digits.substring(0, 8);
        }
      }
      
      setSignupData(prev => ({ ...prev, [name]: formattedPhone }));
    } else {
      setSignupData(prev => ({ ...prev, [name]: value }));
    }
    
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
      // Show generic error message for security
      setLoginError('Email or password is incorrect.');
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
        <div className="container-auth split">
          <aside className="nav-column" role="navigation" aria-label="Sign up navigation">
            <Logo className="nav-logo" variant="green" />
            <div className="nav-buttons">
              <button
                type="button"
                className={`nav-button ${currentForm === 'signin' ? 'active' : ''}`}
                onClick={() => setCurrentForm('signin')}
              >
                Sign In
              </button>
              <button
                type="button"
                className={`nav-button ${currentForm === 'signup' ? 'active' : ''}`}
                onClick={() => setCurrentForm('signup')}
              >
                Sign Up
              </button>
              <button
                type="button"
                className={`nav-button ${currentForm === 'lawyer' ? 'active' : ''}`}
                onClick={() => setCurrentForm('lawyer')}
              >
                Lawyer
              </button>
              <button
                type="button"
                className="nav-button"
                onClick={() => navigate('/')}
              >
                Back
              </button>
            </div>
            <p className="nav-footer">Need help? contact support</p>
          </aside>

          <main className="form-column">
            {currentForm === 'signin' && (
              <form className="auth-form" onSubmit={handleLoginSubmit} noValidate>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                  <IconCourthouse />
                  <h2 id="signin-heading" className="auth-subtitle">Sign in to your account</h2>
                </div>

                {(loginError || (error && currentForm !== 'signup')) && (
                  <div className="error-message" role="alert">{loginError || error}</div>
                )}

                <FormInput
                  ref={loginEmailRef}
                  id="loginEmail"
                  name="email"
                  label="Email address"
                  type="email"
                  placeholder="Email address *"
                  value={loginData.email}
                  onChange={handleLoginChange}
                  error={errors.email}
                  autoComplete="email"
                  required
                />

                <FormInput
                  id="loginPassword"
                  name="password"
                  label="Password"
                  type="password"
                  placeholder="Password *"
                  value={loginData.password}
                  onChange={handleLoginChange}
                  error={errors.password}
                  autoComplete="current-password"
                  required
                />

                <div style={{ display: 'flex', justifyContent: 'flex-start', width: '100%' }}>
                  <button type="submit" className="btn btn-primary auth-button login-btn" disabled={loading} aria-busy={loading}>
                    {loading ? 'Signing in...' : 'SIGN IN'}
                  </button>
                </div>

                <div className="terms">
                  <span>Terms of use · Privacy policy</span>
                </div>
              </form>
            )}

            {currentForm === 'signup' && (
              <form className="auth-form" onSubmit={handleSignupSubmit} noValidate>
                <h1 id="signup-heading" className="auth-title">Create account</h1>
                {error && currentForm === 'signup' && (
                  <div className="error-message" role="alert">{error}</div>
                )}

                <p className="required-note">Fields marked with <span className="required-mark">*</span> are required.</p>

                <div className="name-fields">
                  <FormInput
                    ref={signupFirstRef}
                    id="firstName"
                    name="firstName"
                    label="First name"
                    placeholder="First name *"
                    value={signupData.firstName}
                    onChange={handleSignupChange}
                    error={errors.firstName}
                    autoComplete="given-name"
                    required
                  />
                  <FormInput
                    id="lastName"
                    name="lastName"
                    label="Last name"
                    placeholder="Last name *"
                    value={signupData.lastName}
                    onChange={handleSignupChange}
                    error={errors.lastName}
                    autoComplete="family-name"
                    required
                  />
                </div>

                <FormInput
                  id="signupEmail"
                  name="email"
                  label="Email address"
                  type="email"
                  placeholder="Email address *"
                  value={signupData.email}
                  onChange={handleSignupChange}
                  error={errors.email}
                  autoComplete="email"
                  required
                />

                <FormInput
                  id="signupPhone"
                  name="phone"
                  label="Phone number"
                  type="tel"
                  placeholder="+216 12345678"
                  value={signupData.phone}
                  onChange={handleSignupChange}
                  error={errors.phone}
                  autoComplete="tel"
                  maxLength={12}
                  title="Enter Tunisian phone number: +216 followed by 8 digits"
                  required
                />

                <FormInput
                  id="signupPassword"
                  name="password"
                  label="Password"
                  type="password"
                  placeholder="Password *"
                  value={signupData.password}
                  onChange={handleSignupChange}
                  error={errors.password}
                  autoComplete="new-password"
                  required
                />

                <FormInput
                  id="signupConfirm"
                  name="confirmPassword"
                  label="Confirm password"
                  type="password"
                  placeholder="Confirm password *"
                  value={signupData.confirmPassword}
                  onChange={handleSignupChange}
                  error={errors.confirmPassword}
                  autoComplete="new-password"
                  required
                />

                <button type="submit" className="btn btn-primary auth-button" disabled={loading}>
                  {loading ? 'Creating...' : 'Create account'}
                </button>
              </form>
            )}

            {currentForm === 'lawyer' && (
              <div className="auth-form lawyer-embedded">
                {/* Render the multi-step avocat signup inline */}
                <SignupAvocat />
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};

export default SignupSelect;
