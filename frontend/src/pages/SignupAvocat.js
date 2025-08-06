import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const SignupAvocat = () => {
    const [isSignUp, setIsSignUp] = useState(true); // Start with signup by default
    const [currentStep, setCurrentStep] = useState(1);
    const [loginData, setLoginData] = useState({ email: '', password: '' });
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        confirmPassword: '',
        fullName: '',
        phone: '',
        ville: '',
        specialites: '',
        diplome: '',
        documentsVerif: null // Changed to null for file
    });
    const [errors, setErrors] = useState({});
    const [loginError, setLoginError] = useState('');

    const totalSteps = 3;

    const nextStep = () => {
        if (validateCurrentStep()) {
            setCurrentStep(prev => Math.min(prev + 1, totalSteps));
        }
    };

    const prevStep = () => {
        setCurrentStep(prev => Math.max(prev - 1, 1));
    };

    const validateCurrentStep = () => {
        const newErrors = {};
        
        if (currentStep === 1) {
            if (!formData.fullName.trim()) newErrors.fullName = 'Full name is required';
            if (!formData.email.trim()) newErrors.email = 'Email is required';
            if (!formData.phone.trim()) newErrors.phone = 'Phone number is required';
            if (!formData.ville.trim()) newErrors.ville = 'City is required';
        } else if (currentStep === 2) {
            if (!formData.specialites.trim()) newErrors.specialites = 'Speciality is required';
            if (!formData.diplome.trim()) newErrors.diplome = 'Diploma is required';
            if (!formData.documentsVerif) newErrors.documentsVerif = 'Verification documents (PDF) are required';
        } else if (currentStep === 3) {
            if (!formData.password) newErrors.password = 'Password is required';
            else if (formData.password.length < 6) newErrors.password = 'Password must be at least 6 characters';
            if (!formData.confirmPassword) newErrors.confirmPassword = 'Password confirmation is required';
            else if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'Passwords do not match';
        }
        
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const { signupAvocat, login, loading, error, clearError } = useAuth();
    const navigate = useNavigate();

    // Login handlers
    const handleLoginChange = (e) => {
        const { name, value } = e.target;
        setLoginData(prev => ({ ...prev, [name]: value }));
        if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
        if (error) clearError();
        if (loginError) setLoginError('');
    };

    const validateLogin = () => {
        const newErrors = {};
        if (!loginData.email.trim()) newErrors.email = 'Email is required';
        else if (!/\S+@\S+\.\S+/.test(loginData.email)) newErrors.email = 'Invalid email format';
        if (!loginData.password) newErrors.password = 'Password is required';
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleLoginSubmit = async (e) => {
        e.preventDefault();
        if (!validateLogin()) return;
        
        setLoginError('');
        
        try {
            const response = await login({
                ...loginData,
                userType: 'avocat'
            });
            if (response.user.userType === 'Avocat') {
                navigate('/avocat/dashboard');
            }
        } catch (err) {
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

    // Signup handlers (existing code)

    const handleChange = (e) => {
        const { name, value, type, files } = e.target;
        
        if (type === 'file') {
            const file = files[0];
            if (file && file.type !== 'application/pdf') {
                setErrors(prev => ({
                    ...prev,
                    [name]: 'Only PDF files are allowed'
                }));
                return;
            }
            setFormData(prev => ({
                ...prev,
                [name]: file
            }));
        } else {
            setFormData(prev => ({
                ...prev,
                [name]: value
            }));
        }

        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: ''
            }));
        }
        if (error) {
            clearError();
        }
    };

    const renderStep = () => {
        switch (currentStep) {
            case 1:
                return (
                    <>
                        <input
                            type="text"
                            name="fullName"
                            placeholder="Full Name"
                            value={formData.fullName}
                            onChange={handleChange}
                            className={errors.fullName ? 'error' : ''}
                            required
                        />
                        
                        <input
                            type="email"
                            name="email"
                            placeholder="Email Address"
                            value={formData.email}
                            onChange={handleChange}
                            className={errors.email ? 'error' : ''}
                            required
                        />
                        
                        <input
                            type="tel"
                            name="phone"
                            placeholder="Phone Number"
                            value={formData.phone}
                            onChange={handleChange}
                            className={errors.phone ? 'error' : ''}
                            required
                        />
                        
                        <select
                            name="ville"
                            value={formData.ville}
                            onChange={handleChange}
                            className={errors.ville ? 'error' : ''}
                            required
                        >
                            <option value="">Select City</option>
                            <option value="Tunis">Tunis</option>
                            <option value="Sfax">Sfax</option>
                            <option value="Sousse">Sousse</option>
                            <option value="Gabes">Gabes</option>
                            <option value="Bizerte">Bizerte</option>
                            <option value="Ariana">Ariana</option>
                            <option value="Gafsa">Gafsa</option>
                            <option value="Monastir">Monastir</option>
                            <option value="Kairouan">Kairouan</option>
                            <option value="Kasserine">Kasserine</option>
                            <option value="Mahdia">Mahdia</option>
                            <option value="Nabeul">Nabeul</option>
                        </select>
                    </>
                );
            case 2:
                return (
                    <>
                        <select
                            name="specialites"
                            value={formData.specialites}
                            onChange={handleChange}
                            className={errors.specialites ? 'error' : ''}
                            required
                        >
                            <option value="">Select Speciality</option>
                            <option value="Civil Law">Civil Law</option>
                            <option value="Criminal Law">Criminal Law</option>
                            <option value="Corporate Law">Corporate Law</option>
                            <option value="Family Law">Family Law</option>
                            <option value="Intellectual Property">Intellectual Property</option>
                            <option value="Labor Law">Labor Law</option>
                            <option value="Tax Law">Tax Law</option>
                            <option value="Real Estate Law">Real Estate Law</option>
                        </select>
                        
                        <input
                            type="text"
                            name="diplome"
                            placeholder="Diploma"
                            value={formData.diplome}
                            onChange={handleChange}
                            className={errors.diplome ? 'error' : ''}
                            required
                        />
                        
                        <div className="file-input-wrapper">
                            <input
                                type="file"
                                id="documentsVerif"
                                name="documentsVerif"
                                accept=".pdf"
                                onChange={handleChange}
                                className={`file-input ${errors.documentsVerif ? 'error' : ''}`}
                                required
                            />
                            <label htmlFor="documentsVerif" className={`file-label ${errors.documentsVerif ? 'error' : ''}`}>
                                {formData.documentsVerif ? formData.documentsVerif.name : 'Upload Verification Documents (PDF)'}
                            </label>
                        </div>
                    </>
                );
            case 3:
                return (
                    <>
                        <input
                            type="password"
                            name="password"
                            placeholder="Password"
                            value={formData.password}
                            onChange={handleChange}
                            className={errors.password ? 'error' : ''}
                            required
                        />
                        
                        <input
                            type="password"
                            name="confirmPassword"
                            placeholder="Confirm Password"
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            className={errors.confirmPassword ? 'error' : ''}
                            required
                        />
                        
                        <div className="notice">
                            <p>Account will be reviewed before activation.</p>
                        </div>
                    </>
                );
            default:
                return null;
        }
    };

    const getStepTitle = () => {
        switch (currentStep) {
            case 1:
                return "Personal Information";
            case 2:
                return "Professional Details";
            case 3:
                return "Security Settings";
            default:
                return "Create Account";
        }
    };

    const validateForm = () => {
        const newErrors = {};
        if (!formData.email.trim()) newErrors.email = 'Email is required';
        if (!formData.password) newErrors.password = 'Password is required';
        else if (formData.password.length < 6) newErrors.password = 'Password must be at least 6 characters';
        if (!formData.confirmPassword) newErrors.confirmPassword = 'Password confirmation is required';
        else if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'Passwords do not match';
        if (!formData.fullName.trim()) newErrors.fullName = 'Full name is required';
        if (!formData.phone.trim()) newErrors.phone = 'Phone number is required';
        if (!formData.ville.trim()) newErrors.ville = 'City is required';
        if (!formData.specialites.trim()) newErrors.specialites = 'Specialities are required';
        if (!formData.diplome.trim()) newErrors.diplome = 'Diploma is required';
        if (!formData.documentsVerif) newErrors.documentsVerif = 'Verification documents are required';
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (currentStep < totalSteps) {
            nextStep();
            return;
        }

        if (!validateCurrentStep()) {
            return;
        }

        try {
            // Prepare data as JSON object
            const submitData = {
                email: formData.email,
                password: formData.password,
                fullName: formData.fullName,
                phone: formData.phone,
                ville: formData.ville,
                specialites: formData.specialites,
                diplome: formData.diplome
            };
            
            // Handle file upload by converting to base64 if present
            if (formData.documentsVerif) {
                // Convert file to base64 using Promise wrapper
                const fileData = await new Promise((resolve, reject) => {
                    const reader = new FileReader();
                    reader.onloadend = () => {
                        resolve({
                            data: reader.result,
                            name: formData.documentsVerif.name,
                            type: formData.documentsVerif.type
                        });
                    };
                    reader.onerror = reject;
                    reader.readAsDataURL(formData.documentsVerif);
                });
                
                submitData.documentsVerif = fileData;
            }
            
            await signupAvocat(submitData);
            navigate('/avocat/dashboard');
        } catch (err) {
            console.error('Signup error:', err);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4">
            <div className="auth-container">
                <div className="auth-content">
                    {/* Left side - Large Image */}
                    <div className="auth-image">
                        <img 
                            src="/20943399.jpg" 
                            alt="Legal Services" 
                            className="legal-image"
                        />
                    </div>
                    
                    {/* Right side - Compact Multi-step Form */}
                    <div className="auth-form-wrapper">
                        <form className="auth-form" onSubmit={handleSubmit}>
                            <h1 className="auth-title">Juridika</h1>
                            <p className="auth-subtitle">{getStepTitle()}</p>
                            
                            {/* Step Progress Indicator */}
                            <div className="step-indicator">
                                {[1, 2, 3].map(step => (
                                    <div 
                                        key={step} 
                                        className={`step ${currentStep >= step ? 'active' : ''}`}
                                    >
                                        {step}
                                    </div>
                                ))}
                            </div>
                            
                            {error && (
                                <div className="error-message">{error}</div>
                            )}

                            <div className="form-fields">
                                {renderStep()}
                            </div>

                            <div className="form-buttons">
                                {currentStep > 1 && (
                                    <button 
                                        type="button" 
                                        onClick={prevStep}
                                        className="auth-button secondary"
                                    >
                                        Back
                                    </button>
                                )}
                                
                                <button type="submit" className="auth-button primary" disabled={loading}>
                                    {loading 
                                        ? 'Processing...' 
                                        : currentStep === totalSteps 
                                            ? 'CREATE ACCOUNT' 
                                            : 'Next'
                                    }
                                </button>
                            </div>

                            <div className="auth-links">
                                <Link to="/signup" className="auth-link">
                                    ← Back to Login
                                </Link>
                            </div>
                            
                            <div className="terms">
                                <span>Terms of use. Privacy policy</span>
                            </div>
                        </form>
                    </div>
                </div>
            </div>

            <style jsx>{`
                * {
                    margin: 0;
                    padding: 0;
                    box-sizing: border-box;
                }

                .min-h-screen {
                    min-height: 100vh;
                    background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: 20px;
                }

                .auth-container {
                    background-color: #ffffff;
                    border-radius: 20px;
                    box-shadow: 0 20px 60px rgba(0,0,0,0.1);
                    overflow: hidden;
                    width: 700px;
                    max-width: 100%;
                    min-height: 480px;
                    margin: auto;
                    border: 1px solid rgba(0,0,0,0.05);
                }

                .auth-content {
                    display: flex;
                    min-height: 480px;
                }

                .auth-image {
                    width: 60%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    background: linear-gradient(135deg, #f8f9fa 0%, #dee2e6 100%);
                    padding: 30px;
                    position: relative;
                }

                .legal-image {
                    width: 100%;
                    height: auto;
                    max-width: 300px;
                    max-height: 400px;
                    border-radius: 15px;
                    object-fit: cover;
                    box-shadow: 0 15px 40px rgba(0,0,0,0.15);
                }

                .auth-form-wrapper {
                    width: 40%;
                    padding: 30px 25px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    background-color: #ffffff;
                }

                .auth-form {
                    width: 100%;
                    max-width: 300px;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    text-align: center;
                }

                .auth-title {
                    font-weight: 700;
                    margin: 0 0 6px 0;
                    color: #2c3e50;
                    font-size: 24px;
                    letter-spacing: -0.5px;
                }

                .auth-subtitle {
                    color: #6c757d;
                    font-size: 13px;
                    margin-bottom: 20px;
                    font-weight: 400;
                }

                .step-indicator {
                    display: flex;
                    justify-content: center;
                    gap: 8px;
                    margin-bottom: 20px;
                    width: 100%;
                }

                .step {
                    width: 30px;
                    height: 30px;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 13px;
                    font-weight: 600;
                    transition: all 0.3s ease;
                    background-color: #e9ecef;
                    color: #6c757d;
                    border: 2px solid #e9ecef;
                }

                .step.active {
                    background-color: #2c3e50;
                    color: #ffffff;
                    border-color: #2c3e50;
                    transform: scale(1.1);
                }

                .form-fields {
                    width: 100%;
                    height: 180px;
                    min-height: 180px;
                    max-height: 180px;
                    display: flex;
                    flex-direction: column;
                    gap: 10px;
                    justify-content: flex-start;
                }

                .auth-form input,
                .auth-form select {
                    background-color: #f8f9fa;
                    border: 2px solid #e9ecef;
                    padding: 10px 14px;
                    width: 100%;
                    border-radius: 8px;
                    font-size: 13px;
                    outline: none;
                    transition: all 0.3s ease;
                    color: #495057;
                }

                .auth-form input::placeholder {
                    color: #adb5bd;
                }

                .auth-form input:focus,
                .auth-form select:focus {
                    border-color: #2c3e50;
                    box-shadow: 0 0 0 3px rgba(44, 62, 80, 0.1);
                    background-color: #fff;
                }

                .auth-form input.error,
                .auth-form select.error {
                    border-color: #dc3545;
                    background-color: #f8d7da;
                }

                .file-input-wrapper {
                    position: relative;
                    width: 100%;
                }

                .file-input {
                    position: absolute;
                    opacity: 0;
                    width: 100%;
                    height: 100%;
                    cursor: pointer;
                }

                .file-label {
                    display: block;
                    background-color: #f8f9fa;
                    border: 2px solid #e9ecef;
                    padding: 10px 14px;
                    width: 100%;
                    border-radius: 8px;
                    font-size: 13px;
                    color: #495057;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    text-align: left;
                    position: relative;
                }

                .file-label:hover {
                    border-color: #2c3e50;
                    background-color: #fff;
                }

                .file-label.error {
                    border-color: #dc3545;
                    background-color: #f8d7da;
                }

                .form-buttons {
                    display: flex;
                    gap: 10px;
                    width: 100%;
                    margin: 20px 0 15px 0;
                }

                .auth-button {
                    border-radius: 8px;
                    border: none;
                    font-size: 14px;
                    font-weight: 600;
                    padding: 12px 20px;
                    letter-spacing: 0.5px;
                    text-transform: uppercase;
                    transition: all 0.3s ease;
                    cursor: pointer;
                    flex: 1;
                }

                .auth-button.primary {
                    background-color: #2c3e50;
                    color: #FFFFFF;
                }

                .auth-button.primary:hover {
                    background-color: #1a252f;
                    transform: translateY(-2px);
                    box-shadow: 0 6px 20px rgba(44, 62, 80, 0.3);
                }

                .auth-button.secondary {
                    background-color: #6c757d;
                    color: #FFFFFF;
                }

                .auth-button.secondary:hover {
                    background-color: #5a6268;
                    transform: translateY(-2px);
                    box-shadow: 0 6px 20px rgba(108, 117, 125, 0.3);
                }

                .auth-button:disabled {
                    opacity: 0.6;
                    cursor: not-allowed;
                    transform: none;
                }

                .notice {
                    background-color: #fff3cd;
                    border: 1px solid #ffeaa7;
                    border-radius: 8px;
                    padding: 8px;
                    margin: 10px 0 0 0;
                    width: 100%;
                }

                .notice p {
                    color: #856404;
                    font-size: 12px;
                    margin: 0;
                    text-align: center;
                }

                .auth-links {
                    margin: 15px 0 10px 0;
                    width: 100%;
                }

                .auth-link {
                    color: #2c3e50;
                    text-decoration: none;
                    font-weight: 500;
                    font-size: 14px;
                    transition: all 0.3s ease;
                }

                .auth-link:hover {
                    color: #1a252f;
                    text-decoration: underline;
                }

                .terms {
                    margin-top: 10px;
                    color: #adb5bd;
                    font-size: 11px;
                }

                .error-message {
                    background-color: #dc3545;
                    color: white;
                    padding: 10px;
                    border-radius: 8px;
                    margin-bottom: 15px;
                    font-size: 13px;
                    width: 100%;
                    text-align: center;
                }

                @media (max-width: 768px) {
                    .auth-container {
                        width: 100%;
                        min-height: 100vh;
                        border-radius: 0;
                    }
                    
                    .auth-content {
                        flex-direction: column;
                    }

                    .auth-image {
                        width: 100%;
                        height: 250px;
                        padding: 20px;
                    }

                    .legal-image {
                        max-width: 200px;
                        max-height: 200px;
                    }

                    .auth-form-wrapper {
                        width: 100%;
                        padding: 30px 20px;
                    }
                    
                    .auth-form {
                        max-width: 100%;
                    }

                    .auth-title {
                        font-size: 24px;
                    }

                    .form-buttons {
                        flex-direction: column;
                    }
                }
            `}</style>
        </div>
    );
};

export default SignupAvocat;