import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useValidation } from '../hooks/useValidation';

const SignupAvocat = () => {
    const [currentStep, setCurrentStep] = useState(1);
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
    
    const { errors, validateField, validatePasswordMatch, validateFile, clearError: clearValidationError } = useValidation();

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
        let isValid = true;
        
        if (currentStep === 1) {
            if (!validateField('fullName', formData.fullName, { required: true, type: 'text' })) isValid = false;
            if (!validateField('email', formData.email, { required: true, type: 'email' })) isValid = false;
            if (!validateField('phone', formData.phone, { required: true, type: 'phone' })) isValid = false;
            if (!validateField('ville', formData.ville, { required: true, type: 'text' })) isValid = false;
        } else if (currentStep === 2) {
            if (!validateField('specialites', formData.specialites, { required: true, type: 'text' })) isValid = false;
            if (!validateField('diplome', formData.diplome, { required: true, type: 'text' })) isValid = false;
            
            if (!formData.documentsVerif) {
                validateField('documentsVerif', '', { required: true });
                isValid = false;
            } else {
                const fileValidation = validateFile(formData.documentsVerif);
                if (!fileValidation.isValid) {
                    validateField('documentsVerif', '', { 
                        custom: () => fileValidation.error 
                    });
                    isValid = false;
                } else {
                    clearValidationError('documentsVerif');
                }
            }
        } else if (currentStep === 3) {
            if (!validateField('password', formData.password, { required: true, type: 'password' })) isValid = false;
            if (!validatePasswordMatch(formData.password, formData.confirmPassword)) isValid = false;
        }
        
        return isValid;
    };

    const { signupAvocat, loading, error, clearError } = useAuth();
    const navigate = useNavigate();

    // Signup handlers (existing code)

    const MAX_FILE_SIZE_MB = 10; // Increased file size to 10MB for Cloudinary

    const handleChange = (e) => {
        const { name, value, type, files } = e.target;
        
        if (type === 'file') {
            const file = files[0];
            
            setFormData(prev => ({
                ...prev,
                [name]: file
            }));
            
            // File validation using hook
            if (file) {
                const fileValidation = validateFile(file, { maxSize: MAX_FILE_SIZE_MB });
                if (!fileValidation.isValid) {
                    validateField(name, '', { 
                        custom: () => fileValidation.error 
                    });
                } else {
                    clearValidationError(name);
                }
            }
        } else {
            setFormData(prev => ({
                ...prev,
                [name]: value
            }));
            
            // Clear errors when user starts typing
            if (errors[name]) {
                clearValidationError(name);
            }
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
                        <div className="field-error">{errors.fullName || ''}</div>
                        <input
                            type="text"
                            name="fullName"
                            placeholder="Full Name *"
                            value={formData.fullName}
                            onChange={handleChange}
                            className={errors.fullName ? 'error' : ''}
                        />
                        
                        <div className="field-error">{errors.email || ''}</div>
                        <input
                            type="email"
                            name="email"
                            placeholder="Email Address *"
                            value={formData.email}
                            onChange={handleChange}
                            className={errors.email ? 'error' : ''}
                        />
                        
                        <div className="field-error">{errors.phone || ''}</div>
                        <input
                            type="tel"
                            name="phone"
                            placeholder="Phone Number *"
                            value={formData.phone}
                            onChange={handleChange}
                            className={errors.phone ? 'error' : ''}
                        />
                        
                        <div className="field-error">{errors.ville || ''}</div>
                        <select
                            name="ville"
                            value={formData.ville}
                            onChange={handleChange}
                            className={errors.ville ? 'error' : ''}
                        >
                            <option value="">Select City * </option>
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
                        <div className="field-error">{errors.specialites || ''}</div>
                        <select
                            name="specialites"
                            value={formData.specialites}
                            onChange={handleChange}
                            className={errors.specialites ? 'error' : ''}
                        >
                            <option value="">Select Speciality *</option>
                            <option value="Civil Law">Civil Law</option>
                            <option value="Criminal Law">Criminal Law</option>
                            <option value="Corporate Law">Corporate Law</option>
                            <option value="Family Law">Family Law</option>
                            <option value="Intellectual Property">Intellectual Property</option>
                            <option value="Labor Law">Labor Law</option>
                            <option value="Tax Law">Tax Law</option>
                            <option value="Real Estate Law">Real Estate Law</option>
                        </select>
                        
                        <div className="field-error">{errors.diplome || ''}</div>
                        <input
                            type="text"
                            name="diplome"
                            placeholder="Diploma *"
                            value={formData.diplome}
                            onChange={handleChange}
                            className={errors.diplome ? 'error' : ''}
                        />
                        
                        <div className="field-error">{errors.documentsVerif || ''}</div>
                        <div className="file-upload-container">
                            <input
                                type="file"
                                id="documentsVerif"
                                name="documentsVerif"
                                accept=".pdf,.jpg,.jpeg,.png"
                                onChange={handleChange}
                                className="file-input"
                            />
                            <label 
                                htmlFor="documentsVerif" 
                                className={`file-upload-label ${errors.documentsVerif ? 'error' : ''}`}
                            >
                                <span className="file-upload-icon">📁</span>
                                <span className="file-upload-text">
                                    {formData.documentsVerif ? formData.documentsVerif.name : 'Upload Documents (PDF, JPG, PNG) *'}
                                </span>
                            </label>
                        </div>
                    </>
                );
            case 3:
                return (
                    <>
                        <div className="field-error">{errors.password || ''}</div>
                        <input
                            type="password"
                            name="password"
                            placeholder="Password *"
                            value={formData.password}
                            onChange={handleChange}
                            className={errors.password ? 'error' : ''}
                        />
                        
                        <div className="field-error">{errors.confirmPassword || ''}</div>
                        <input
                            type="password"
                            name="confirmPassword"
                            placeholder="Confirm Password"
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            className={errors.confirmPassword ? 'error' : ''}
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
            // Use FormData for file upload
            const form = new FormData();
            form.append('email', formData.email);
            form.append('password', formData.password);
            form.append('fullName', formData.fullName);
            form.append('phone', formData.phone);
            form.append('ville', formData.ville);
            form.append('specialites', formData.specialites);
            form.append('diplome', formData.diplome);
            if (formData.documentsVerif) {
                form.append('documentsVerif', formData.documentsVerif);
            }

            await signupAvocat(form);
            navigate('/avocat/dashboard');
        } catch (err) {
            console.error('Signup error:', err);
        }
    };

    return (
        <div className="min-h-70 flex items-center justify-center p-4">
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
                        <form className="auth-form" onSubmit={handleSubmit} noValidate>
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
                                        className="auth-button secondary mt-4"
                                    >
                                        Back
                                    </button>
                                )}
                                
                                <button type="submit" className="auth-button primary mt-4" disabled={loading}>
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
                    min-height: 400px;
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
                    background: linear-gradient(135deg, #f8f9fa 0%, #dee2e6 80%);
                    padding: 30px;
                    position: relative;
                }

                .legal-image {
                    width: 100%;
                    height: auto;
                    max-width: 800px;
                    max-height: 600px;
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
                    margin: 0 0 4px 0;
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
                    margin-bottom: 5px;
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
                    margin-top: 10px;
                    width: 100%;
                    min-height: 190px;
                    max-height: 190px;
                    display: flex;
                    flex-direction: column;
                    gap: 3px;
                    justify-content: flex-start;
                }

                .field-error {
                    color: #dc3545;
                    font-size: 9px;
                    font-weight: 500;
                    margin-bottom: 1px;
                    text-align: left;
                    width: 100%;
                    line-height: 1.2;
                    min-height: 10px;
                    display: flex;
                    align-items: center;
                }

                .auth-form input,
                .auth-form select {
                    background-color: #f8f9fa;
                    border: 2px solid #e9ecef;
                    padding: 5px;
                    width: 100%;
                    border-radius: 8px;
                    font-size: 10px;
                    outline: none;
                    transition: all 0.3s ease;
                    color: #495057;
                    min-height: 30px;
                    margin-top: 2px;
                    color : #495057;
                }

                .auth-form input::placeholder {
                    color: #adb5bd;
                }

                .auth-form input.error::placeholder,
                .auth-form select.error option:first-child {
                    color: #dc3545;
                    font-weight: 500;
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
                    border: 2px solid #e9ecef;
                    border-radius: 8px;
                }

                .file-upload-container {
                    position: relative;
                    width: 100%;
                    margin-top: 4px;
                }

                .file-input {
                    position: absolute;
                    opacity: 0;
                    width: 100%;
                    height: 100%;
                    cursor: pointer;
                    z-index: 2;
                }

                .file-upload-label {
                    display: flex;
                    align-items: center;
                    background-color: #f8f9fa;
                    border: 2px solid #e9ecef;
                    padding: 12px 15px;
                    width: 100%;
                    border-radius: 8px;
                    font-size: 14px;
                    color: #495057;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    text-align: left;
                    position: relative;
                    min-height: 40px;
                    gap: 8px;
                }

                .file-upload-label:hover {
                    border-color: #2c3e50;
                    background-color: #fff;
                }

                .file-upload-label.error {
                    border-color: #dc3545;
                    background-color: #f8d7da;
                }

                .file-upload-icon {
                    font-size: 14px;
                    opacity: 0.7;
                }

                .file-upload-text {
                    flex: 1;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }

                .form-buttons {
                    display: flex;
                    gap: 10px;
                    width: 100%;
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
                    margin: 5px 0 5px 0;
                    width: 80%;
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
                    padding: 4px 8px;
                    border-radius: 8px;
                    margin-bottom: 7px;
                    font-size: 10px;
                    width: 100%;
                    text-align: center;
                    line-height: 1.3;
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