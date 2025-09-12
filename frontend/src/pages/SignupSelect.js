import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useValidation } from '../hooks/useValidation';
import { PASSWORD_POLICY_MESSAGE } from '../utils/password';
import Logo from '../components/Logo';
import IconCourthouse from '../components/IconCourthouse';
import FormInput from '../components/FormInput';
import './SignupSelect.css';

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
    validateFile,
    clearError: clearValidationError,
  } = useValidation();
  
  const [loginError, setLoginError] = useState('');
  
  const { login, signupClient, signupAvocat, loading, error, clearError } = useAuth();
  const navigate = useNavigate();
  
  /* ------------------------ Inlined Avocat form logic --------------------- */
  const [avocatStep, setAvocatStep] = useState(1);
  const [avocatData, setAvocatData] = useState({
    email: '', password: '', confirmPassword: '', fullName: '', phone: '', ville: '', adresseCabinet: '', specialites: '', diplome: '', bio: '', documentsVerif: null, avatarUrl: null, anneExperience: '', langues: []
  });
  const [cities, setCities] = useState([]);
  const [loadingCities, setLoadingCities] = useState(true);
  const [isStepValidAvocat, setIsStepValidAvocat] = useState(false);
  const totalAvocatSteps = 3;
  const avocatPrevRef = useRef(avocatStep);
  const [avocatDirection, setAvocatDirection] = useState('');

  useEffect(() => {
    if (avocatPrevRef.current !== avocatStep) {
      setAvocatDirection(avocatStep > avocatPrevRef.current ? 'forward' : 'backward');
      avocatPrevRef.current = avocatStep;
      const t = setTimeout(() => setAvocatDirection(''), 360);
      return () => clearTimeout(t);
    }
  }, [avocatStep]);

  useEffect(() => {
    // load cities (simulated)
    setLoadingCities(true);
    setTimeout(() => {
      const tunisianCities = ['Tunis','Sfax','Sousse','Gabes','Bizerte','Ariana','Gafsa','Monastir','Kairouan','Kasserine','Mahdia','Nabeul','Tataouine','Kebili','Siliana','Kef','Jendouba','Zaghouan','Beja','Manouba','Medenine','Tozeur','Sidi Bouzid','Ben Arous'];
      setCities(tunisianCities.sort());
      setLoadingCities(false);
    }, 400);
  }, []);

  useEffect(() => {
    // simple presence checks per step
    const valid = (() => {
      if (avocatStep === 1) return !!avocatData.fullName && !!avocatData.email && !!avocatData.ville;
      if (avocatStep === 2) return !!avocatData.specialites && !!avocatData.diplome && !!avocatData.documentsVerif;
      if (avocatStep === 3) return avocatData.password && avocatData.password.length >= 8 && (avocatData.password === avocatData.confirmPassword);
      return true;
    })();
    setIsStepValidAvocat(valid);
  }, [avocatData, avocatStep]);

  const handleAvocatChange = (e) => {
    const { name, value, type, files, checked } = e.target;
    if (type === 'file') {
      setAvocatData(prev => ({ ...prev, [name]: files[0] }));
    } else if (type === 'checkbox' && name.startsWith('langue_')) {
      const language = name.replace('langue_', '');
      setAvocatData(prev => ({ ...prev, langues: checked ? [...prev.langues, language] : prev.langues.filter(l => l !== language) }));
    } else {
      setAvocatData(prev => ({ ...prev, [name]: value }));
      if (errors[name]) clearValidationError(name);
      if (error) clearError();
    }
  };

  const handleAvocatPhoneChange = (e) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 8) value = value.slice(0,8);
    setAvocatData(prev => ({ ...prev, phone: value }));
    if (errors.phone) clearValidationError('phone');
    if (error) clearError();
  };

  const avocatNext = () => { if (validateAvocatStep()) setAvocatStep(s => Math.min(s+1, totalAvocatSteps)); };
  const avocatPrev = () => setAvocatStep(s => Math.max(s-1,1));

  const validateAvocatStep = () => {
    let ok = true;
    if (avocatStep === 1) {
      if (!validateField('fullName', avocatData.fullName, { required: true })) ok = false;
      if (!validateField('email', avocatData.email, { required: true, type: 'email' })) ok = false;
      if (!validateField('ville', avocatData.ville, { required: true })) ok = false;
    } else if (avocatStep === 2) {
      if (!validateField('specialites', avocatData.specialites, { required: true })) ok = false;
      if (!validateField('diplome', avocatData.diplome, { required: true })) ok = false;
      if (!avocatData.documentsVerif) {
        validateField('documentsVerif', '', { required: true }); ok = false;
      } else {
        const f = validateFile(avocatData.documentsVerif);
        if (!f.isValid) { validateField('documentsVerif', '', { custom: () => f.error }); ok = false; } else { clearValidationError('documentsVerif'); }
      }
    } else if (avocatStep === 3) {
      if (!validateField('password', avocatData.password, { required: true, type: 'password' })) ok = false;
      if (!validatePasswordMatch(avocatData.password, avocatData.confirmPassword)) ok = false;
    }
    return ok;
  };

  const handleAvocatSubmit = async (e) => {
    e.preventDefault();
    if (avocatStep < totalAvocatSteps) { avocatNext(); return; }
    if (!validateAvocatStep()) return;
    try {
      const form = new FormData();
      Object.keys(avocatData).forEach(k => {
        if (avocatData[k] !== null && avocatData[k] !== undefined) {
          if (k === 'langues') form.append(k, JSON.stringify(avocatData[k]));
          else form.append(k, avocatData[k]);
        }
      });
      await signupAvocat(form);
      navigate('/avocat/dashboard');
    } catch (err) { console.error('signup avocat error', err); }
  };

  const AvocatFormInner = () => {
    const renderStep = () => {
      switch (avocatStep) {
        case 1:
          return (
            <>
              <div className="field-error">{errors.fullName || ''}</div>
              <input type="text" name="fullName" placeholder="Full Name *" value={avocatData.fullName} onChange={handleAvocatChange} className={errors.fullName ? 'error' : ''} />
              <div className="field-error">{errors.email || ''}</div>
              <input type="email" name="email" placeholder="Email Address *" value={avocatData.email} onChange={handleAvocatChange} className={errors.email ? 'error' : ''} />
              <div className="field-error">{errors.phone || ''}</div>
              <div className="phone-input-container"><span className="phone-prefix">+216</span><input type="tel" name="phone" placeholder="12345678" value={avocatData.phone} onChange={handleAvocatPhoneChange} className={`phone-input ${errors.phone ? 'error' : ''}`} maxLength="8" /></div>
              <div className="field-error">{errors.ville || ''}</div>
              <select name="ville" value={avocatData.ville} onChange={handleAvocatChange} className={errors.ville ? 'error' : ''} disabled={loadingCities}><option value="">{loadingCities ? 'Loading cities...' : 'Select City *'}</option>{cities.map(c => <option key={c} value={c}>{c}</option>)}</select>
            </>
          );
        case 2:
          return (
            <>
              <div className="field-error">{errors.specialites || ''}</div>
              <select name="specialites" value={avocatData.specialites} onChange={handleAvocatChange} className={errors.specialites ? 'error' : ''}><option value="">Select Speciality *</option><option value="Civil Law">Civil Law</option><option value="Criminal Law">Criminal Law</option><option value="Corporate Law">Corporate Law</option><option value="Family Law">Family Law</option><option value="Intellectual Property">Intellectual Property</option><option value="Labor Law">Labor Law</option><option value="Tax Law">Tax Law</option><option value="Real Estate Law">Real Estate Law</option></select>
              <div className="field-error">{errors.diplome || ''}</div>
              <input type="text" name="diplome" placeholder="Diploma *" value={avocatData.diplome} onChange={handleAvocatChange} className={errors.diplome ? 'error' : ''} />
              <div className="field-error">{errors.documentsVerif || ''}</div>
              <div className={`file-upload-container ${errors.documentsVerif ? 'error' : ''}`}>
                <input type="file" id="documentsVerif" name="documentsVerif" accept=".pdf,.jpg,.jpeg,.png" onChange={handleAvocatChange} className="file-input-hidden" />
                <label htmlFor="documentsVerif" className="file-upload-label">{avocatData.documentsVerif ? `✓ ${avocatData.documentsVerif.name}` : 'Upload verification document (PDF/JPG/PNG)'}</label>
              </div>
            </>
          );
        case 3:
          return (
            <>
              <div className="field-error">{errors.password || ''}</div>
              <input type="password" name="password" placeholder="Password *" value={avocatData.password} onChange={handleAvocatChange} className={errors.password ? 'error' : ''} minLength="8" />
              <small className="field-help">{PASSWORD_POLICY_MESSAGE}</small>
              <div className="field-error">{errors.confirmPassword || ''}</div>
              <input type="password" name="confirmPassword" placeholder="Confirm Password" value={avocatData.confirmPassword} onChange={handleAvocatChange} className={errors.confirmPassword ? 'error' : ''} minLength="8" />
            </>
          );
        default:
          return <div className="notice"><p>Account will be reviewed before activation.</p></div>;
      }
    };

    return (
      <>
        <h1 className="auth-title">Juridika</h1>
        <p className="auth-subtitle">{avocatStep === 1 ? 'Personal Information' : avocatStep === 2 ? 'Professional Details' : 'Security Settings'}</p>
        <div className="progress-bar" role="progressbar" aria-valuemin={1} aria-valuemax={totalAvocatSteps} aria-valuenow={avocatStep}><div className="progress-track"><div className="progress-fill" style={{ width: `${((avocatStep-1)/(totalAvocatSteps-1))*100}%` }} /></div><div className="progress-labels"><span className={`progress-label ${avocatStep === 1 ? 'active' : ''}`}>Personal</span><span className={`progress-label ${avocatStep === 2 ? 'active' : ''}`}>Professional</span><span className={`progress-label ${avocatStep === 3 ? 'active' : ''}`}>Security</span></div></div>
        {error && <div className="error-message">{error}</div>}
        <div className="form-fields"><div className={`step-panel step-${avocatStep} ${avocatDirection === 'forward' ? 'enter-forward' : ''} ${avocatDirection === 'backward' ? 'enter-backward' : ''}`} key={`step-${avocatStep}`}>{renderStep()}</div></div>
        <div className="form-buttons">
          {avocatStep > 1 && <button type="button" onClick={avocatPrev} className="auth-button secondary mt-4">Back</button>}
          <button type="submit" className="auth-button primary mt-4" disabled={loading || !isStepValidAvocat} title={!isStepValidAvocat ? 'Please complete required fields for this step' : undefined}>{loading ? 'Processing...' : avocatStep === totalAvocatSteps ? 'CREATE ACCOUNT' : 'Next'}</button>
        </div>
        <div className="auth-links"><Link to="/" className="auth-link">← Back to Home</Link></div>
        <div className="terms"><span>Terms of use. Privacy policy</span></div>
      </>
    );
  };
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
                Join as a client
              </button>
              <button
                type="button"
                className={`nav-button ${currentForm === 'lawyer' ? 'active' : ''}`}
                onClick={() => setCurrentForm('lawyer')}
              >
                Join as a Lawyer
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
                  minLength={8}
                />
                <div className="field-help">{PASSWORD_POLICY_MESSAGE}</div>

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
                  minLength={8}
                />

                <button type="submit" className="btn btn-primary auth-button" disabled={loading}>
                  {loading ? 'Creating...' : 'Create account'}
                </button>
              </form>
            )}

            {currentForm === 'lawyer' && (
              <div className="auth-form lawyer-embedded">
                {/* Inlined Avocat multi-step form (migrated from SignupAvocat.js) */}
                <div className="signup-avocat-page">
                  <div className="auth-content">
                    <div className="auth-form-wrapper full-width">
                      <form className="auth-form" onSubmit={handleAvocatSubmit} noValidate>
                        <AvocatFormInner />
                      </form>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};

export default SignupSelect;
