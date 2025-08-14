import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useValidation } from '../hooks/useValidation';
import Loader from '../components/Loader';

const SignupAvocat = () => {
    const [currentStep, setCurrentStep] = useState(1);
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        confirmPassword: '',
        fullName: '',
        phone: '',
        ville: '',
        adresseCabinet: '', // New field for cabinet address
        specialites: '',
        diplome: '',
        bio: '', // New field for bio
        documentsVerif: null, // Changed to null for file
        avatarUrl: null, // New field for avatar
        anneExperience: '', // New field for years of experience
        langues: [], // New field for languages
        disponibilites: {
            lundi: { available: true, startTime: '08:00', endTime: '16:00' },
            mardi: { available: true, startTime: '08:00', endTime: '16:00' },
            mercredi: { available: true, startTime: '08:00', endTime: '16:00' },
            jeudi: { available: true, startTime: '08:00', endTime: '16:00' },
            vendredi: { available: true, startTime: '08:00', endTime: '16:00' },
            samedi: { available: true, startTime: '08:00', endTime: '14:00' },
            dimanche: { available: false, startTime: '', endTime: '' }
        }
    });
    
    // State for cities from API
    const [cities, setCities] = useState([]);
    const [loadingCities, setLoadingCities] = useState(true);
    
    const { errors, validateField, validatePasswordMatch, validateFile, clearError: clearValidationError } = useValidation();

    const totalSteps = 6;

    // Fetch cities from API
    useEffect(() => {
        const loadCities = () => {
            setLoadingCities(true);
            
            // Simulate API call with timeout to show loading state
            setTimeout(() => {
                const tunisianCities = [
                    'Tunis', 'Sfax', 'Sousse', 'Gabes', 'Bizerte', 'Ariana', 
                    'Gafsa', 'Monastir', 'Kairouan', 'Kasserine', 'Mahdia', 
                    'Nabeul', 'Tataouine', 'Kebili', 'Siliana', 'Kef',
                    'Jendouba', 'Zaghouan', 'Beja', 'Manouba', 'Medenine',
                    'Tozeur', 'Sidi Bouzid', 'Ben Arous'
                ];
                setCities(tunisianCities.sort());
                setLoadingCities(false);
            }, 500); // Half second delay to simulate API call
        };

        loadCities();
    }, []);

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
            if (!validateField('phone', formData.phone, { required: true, type: 'phone', minLength: 8, maxLength: 8 })) isValid = false;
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
        } else if (currentStep === 4) {
            // Availability validation is optional
            isValid = true;
        } else if (currentStep === 5) {
            // Profile details validation - all optional except experience
            if (formData.anneExperience && (!Number.isInteger(Number(formData.anneExperience)) || Number(formData.anneExperience) < 0)) {
                validateField('anneExperience', formData.anneExperience, { 
                    custom: () => 'Years of experience must be a valid number' 
                });
                isValid = false;
            }
            
            // Validate avatar file if uploaded
            if (formData.avatarUrl) {
                const fileValidation = validateFile(formData.avatarUrl, { maxSize: 5, allowedTypes: ['image/jpeg', 'image/jpg', 'image/png'] });
                if (!fileValidation.isValid) {
                    validateField('avatarUrl', '', { 
                        custom: () => fileValidation.error 
                    });
                    isValid = false;
                } else {
                    clearValidationError('avatarUrl');
                }
            }
        }
        
        return isValid;
    };

    const { signupAvocat, loading, error, clearError } = useAuth();
    const navigate = useNavigate();

    // Signup handlers (existing code)

    const handleAvailabilityChange = (day, field, value) => {
        setFormData(prev => ({
            ...prev,
            disponibilites: {
                ...prev.disponibilites,
                [day]: {
                    ...prev.disponibilites[day],
                    [field]: value
                }
            }
        }));
    };

    const MAX_FILE_SIZE_MB = 10; // Increased file size to 10MB for Cloudinary

    const handleChange = (e) => {
        const { name, value, type, files, checked } = e.target;
        
        if (type === 'file') {
            const file = files[0];
            
            setFormData(prev => ({
                ...prev,
                [name]: file
            }));
            
            // File validation using hook
            if (file) {
                let maxSize = MAX_FILE_SIZE_MB;
                let allowedTypes = undefined;
                
                // Different validation for avatar vs documents
                if (name === 'avatarUrl') {
                    maxSize = 5; // 5MB for images
                    allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
                }
                
                const fileValidation = validateFile(file, { maxSize, allowedTypes });
                if (!fileValidation.isValid) {
                    validateField(name, '', { 
                        custom: () => fileValidation.error 
                    });
                } else {
                    clearValidationError(name);
                }
            }
        } else if (type === 'checkbox' && name.startsWith('langue_')) {
            // Handle language checkboxes
            const language = name.replace('langue_', '');
            setFormData(prev => ({
                ...prev,
                langues: checked 
                    ? [...prev.langues, language]
                    : prev.langues.filter(lang => lang !== language)
            }));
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

    // Special handler for phone number with +216 prefix and 8 digits
    const handlePhoneChange = (e) => {
        let value = e.target.value;
        
        // Remove all non-digits
        value = value.replace(/\D/g, '');
        
        // Limit to 8 digits
        if (value.length > 8) {
            value = value.slice(0, 8);
        }
        
        // Update form data with just the 8 digits
        setFormData(prev => ({
            ...prev,
            phone: value
        }));
        
        // Clear errors when user starts typing
        if (errors.phone) {
            clearValidationError('phone');
        }
        
        if (error) {
            clearError();
        }
    };

    // Drag and drop handlers for file upload
    const [isDragOver, setIsDragOver] = useState(false);

    const handleDragOver = (e) => {
        e.preventDefault();
        setIsDragOver(true);
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        setIsDragOver(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragOver(false);
        
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            const file = files[0];
            
            // Check file type
            const allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
            if (!allowedTypes.includes(file.type)) {
                validateField('documentsVerif', '', { 
                    custom: () => 'Please upload only PDF, JPG, or PNG files'
                });
                return;
            }
            
            // Update form data
            setFormData(prev => ({
                ...prev,
                documentsVerif: file
            }));
            
            // Validate file
            const fileValidation = validateFile(file);
            if (!fileValidation.isValid) {
                validateField('documentsVerif', '', { 
                    custom: () => fileValidation.error 
                });
            } else {
                clearValidationError('documentsVerif');
            }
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
                        <div className="phone-input-container" style={{ display: 'flex', alignItems: 'center' }}>
                            <span className="phone-prefix" style={{ 
                                padding: '12px 8px', 
                                backgroundColor: '#f5f5f5', 
                                border: '1px solid #ddd', 
                                borderRight: 'none',
                                borderRadius: '4px 0 0 4px',
                                fontSize: '14px',
                                color: '#666'
                            }}>
                                +216
                            </span>
                            <input
                                type="tel"
                                name="phone"
                                placeholder="12345678"
                                value={formData.phone}
                                onChange={handlePhoneChange}
                                className={errors.phone ? 'error' : ''}
                                maxLength="8"
                                style={{ 
                                    borderRadius: '0 4px 4px 0',
                                    borderLeft: 'none',
                                    flex: 1
                                }}
                            />
                        </div>
                        
                        <div className="field-error">{errors.ville || ''}</div>
                        <select
                            name="ville"
                            value={formData.ville}
                            onChange={handleChange}
                            className={errors.ville ? 'error' : ''}
                            disabled={loadingCities}
                        >
                            <option value="">
                                {loadingCities ? 'Loading cities...' : 'Select City *'}
                            </option>
                            {cities.map(city => (
                                <option key={city} value={city}>
                                    {city}
                                </option>
                            ))}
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
                        <div 
                            className={`file-upload-container drag-drop-area ${isDragOver ? 'drag-over' : ''} ${errors.documentsVerif ? 'error' : ''}`}
                            onDragOver={handleDragOver}
                            onDragLeave={handleDragLeave}
                            onDrop={handleDrop}
                            style={{
                                border: `2px dashed ${isDragOver ? '#007bff' : '#ddd'}`,
                                borderRadius: '6px',
                                padding: '20px 15px',
                                textAlign: 'center',
                                backgroundColor: isDragOver ? '#f8f9ff' : '#fafafa',
                                cursor: 'pointer',
                                transition: 'all 0.3s ease',
                                position: 'relative',
                                minHeight: '80px'
                            }}
                        >
                            <input
                                type="file"
                                id="documentsVerif"
                                name="documentsVerif"
                                accept=".pdf,.jpg,.jpeg,.png"
                                onChange={handleChange}
                                className="file-input"
                                style={{ display: 'none' }}
                            />
                            <label 
                                htmlFor="documentsVerif" 
                                style={{
                                    cursor: 'pointer',
                                    display: 'block',
                                    width: '100%',
                                    height: '100%'
                                }}
                            >
                                <div className="file-upload-icon" style={{ fontSize: '24px', marginBottom: '8px' }}>
                                    {formData.documentsVerif ? '📄' : '📁'}
                                </div>
                                <div className="file-upload-text" style={{ 
                                    fontSize: '14px', 
                                    color: isDragOver ? '#007bff' : '#666',
                                    marginBottom: '4px'
                                }}>
                                    {formData.documentsVerif ? (
                                        <div>
                                            <div style={{ fontWeight: 'bold', color: '#28a745', fontSize: '13px' }}>
                                                ✓ {formData.documentsVerif.name}
                                            </div>
                                            <div style={{ fontSize: '11px', color: '#666' }}>
                                                Click to change
                                            </div>
                                        </div>
                                    ) : (
                                        <div>
                                            <div style={{ fontWeight: 'bold', fontSize: '13px' }}>
                                                {isDragOver ? 'Documents for Verification' : ''}
                                            </div>
                                            <div style={{ fontSize: '11px', margin: '2px 0', color: '#888' }}>
                                                or click to browse • PDF, JPG, PNG
                                            </div>
                                        </div>
                                    )}
                                </div>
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
                    </>
                );
            case 4:
                return (
                    <div className="availability-section">
                        <h3 className="availability-title">Weekly Availability</h3>
                        <div className="availability-schedule">
                            {Object.entries(formData.disponibilites).map(([day, schedule]) => (
                                <div key={day} className="day-schedule">
                                    <div className="day-header">
                                        <label className="day-label">
                                            <input
                                                type="checkbox"
                                                checked={schedule.available}
                                                onChange={(e) => handleAvailabilityChange(day, 'available', e.target.checked)}
                                                className="day-checkbox"
                                            />
                                            <span className="day-name">
                                                {day === 'lundi' ? 'Mon' : 
                                                 day === 'mardi' ? 'Tue' : 
                                                 day === 'mercredi' ? 'Wed' : 
                                                 day === 'jeudi' ? 'Thu' : 
                                                 day === 'vendredi' ? 'Fri' : 
                                                 day === 'samedi' ? 'Sat' : 'Sun'}
                                            </span>
                                        </label>
                                        {schedule.available && (
                                            <div className="time-inputs">
                                                <input
                                                    type="time"
                                                    value={schedule.startTime}
                                                    onChange={(e) => handleAvailabilityChange(day, 'startTime', e.target.value)}
                                                    className="time-input"
                                                />
                                                <span className="time-separator">→</span>
                                                <input
                                                    type="time"
                                                    value={schedule.endTime}
                                                    onChange={(e) => handleAvailabilityChange(day, 'endTime', e.target.value)}
                                                    className="time-input"
                                                />
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                       
                    </div>
                );
            case 5:
                return (
                    <div className="profile-section">
                        <h3 className="profile-title">Professional Profile</h3>
                        
                        <div className="field-error">{errors.avatarUrl || ''}</div>
                        <div className="file-upload-container">
                            <input
                                type="file"
                                id="avatarUrl"
                                name="avatarUrl"
                                accept=".jpg,.jpeg,.png"
                                onChange={handleChange}
                                className="file-input"
                            />
                            <label 
                                htmlFor="avatarUrl" 
                                className={`file-upload-label ${errors.avatarUrl ? 'error' : ''}`}
                            >
                                <span className="file-upload-icon">📷</span>
                                <span className="file-upload-text">
                                    {formData.avatarUrl ? formData.avatarUrl.name : 'Upload Profile Picture (Optional)'}
                                </span>
                            </label>
                        </div>
                        
                        <div className="field-error">{errors.anneExperience || ''}</div>
                        <input
                            type="number"
                            name="anneExperience"
                            placeholder="Years of Experience"
                            value={formData.anneExperience}
                            onChange={handleChange}
                            className={errors.anneExperience ? 'error' : ''}
                            min="0"
                            max="50"
                        />
                    </div>
                );
            case 6:
                return (
                    <div className="profile-section">
                        <h3 className="profile-title">Additional Information (Optional)</h3>


                        <div className="field-error">{errors.adresseCabinet || ''}</div>
                        <input
                            type="text"
                            name="adresseCabinet"
                            placeholder="Cabinet Address (Optional)"
                            value={formData.adresseCabinet}
                            onChange={handleChange}
                            className={errors.adresseCabinet ? 'error' : ''}
                        />

                        <div className="field-error">{errors.bio || ''}</div>
                        <textarea
                            name="bio"
                            placeholder="Professional Bio (Optional)"
                            value={formData.bio}
                            onChange={handleChange}
                            className={errors.bio ? 'error' : ''}
                            rows="4"
                            style={{ resize: 'vertical', minHeight: '80px' }}
                        />

                        <div className="languages-section">
                            <label className="languages-label">Languages Spoken (Optional)</label>
                            <div className="languages-grid">
                                {['Arabic', 'French', 'English', 'German', 'Italian', 'Spanish'].map(language => (
                                    <label key={language} className="language-checkbox">
                                        <input
                                            type="checkbox"
                                            name={`langue_${language}`}
                                            checked={formData.langues.includes(language)}
                                            onChange={handleChange}
                                            className="checkbox-input"
                                        />
                                        <span className="checkbox-label">{language}</span>
                                    </label>
                                ))}
                            </div>
                        </div>
                    </div>
                );
            default:
                return (
                    <div className="notice">
                        <p>Account will be reviewed before activation.</p>
                    </div>
                );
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
            case 4:
                return "Availability Schedule";
            case 5:
                return "Professional Profile";
            case 6:
                return "Create Account";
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
            form.append('phone', `+216${formData.phone}`);
            form.append('ville', formData.ville);
            form.append('district', formData.district);
            form.append('specialites', formData.specialites);
            form.append('diplome', formData.diplome);
            form.append('disponibilites', JSON.stringify(formData.disponibilites));
            
            // Add new fields
            if (formData.anneExperience) {
                form.append('anneExperience', formData.anneExperience);
            }
            if (formData.langues.length > 0) {
                form.append('langues', JSON.stringify(formData.langues));
            }
            if (formData.adresseCabinet) {
                form.append('adresseCabinet', formData.adresseCabinet);
            }
            if (formData.bio) {
                form.append('bio', formData.bio);
            }
            
            // Add files
            if (formData.documentsVerif) {
                form.append('documentsVerif', formData.documentsVerif);
            }
            if (formData.avatarUrl) {
                form.append('avatarUrl', formData.avatarUrl);
            }

            await signupAvocat(form);
            navigate('/avocat/dashboard');
        } catch (err) {
            console.error('Signup error:', err);
        }
    };

    // Show loader when loading
    if (loading) {
        return <Loader />;
    }

    return (
        <div className="signup-avocat-page">
            <div className="auth-background">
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
                                {[1, 2, 3, 4, 5, 6].map(step => (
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
                                <Link to="/" className="auth-link">
                                    ← Back to Home
                                </Link>
                            </div>
                            
                            <div className="terms">
                                <span>Terms of use. Privacy policy</span>
                            </div>
                        </form>

                       
                    </div>
                </div>
            </div>
            </div>

            <style jsx>{`
                * {
                    margin: 0;
                    padding: 0;
                    box-sizing: border-box;
                }

                .signup-avocat-page {
                    min-height: 100vh;
                    background: #edfffe;
                    background: linear-gradient(106deg,rgba(237, 255, 254, 1) 0%, rgba(153, 207, 255, 1) 50%, rgba(255, 255, 255, 1) 100%);
                    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                    overflow-x: hidden;
                }

                .auth-background {
                    min-height: 100vh;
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

                .auth-container {
                    background-color: rgba(255, 255, 255, 0.95);
                    border-radius: 24px;
                    box-shadow: 0 25px 50px rgba(0, 0, 0, 0.1), 0 8px 16px rgba(0, 0, 0, 0.05);
                    overflow: hidden;
                    width: 1000px;
                    max-width: 95%;
                    min-height: 600px;
                    margin: auto;
                    backdrop-filter: blur(20px);
                    border: 1px solid rgba(255, 255, 255, 0.2);
                    z-index: 2;
                    position: relative;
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
                    max-height: 800px;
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
                    overflow: hidden;
                    margin-top: 10px;
                    width: 100%;
                    min-height: 220px;
                    max-height: 300px;
                    overflow-y: auto;
                    overflow-x: hidden;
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
                .auth-form select,
                .auth-form textarea {
                    background-color: #f8f9fa;
                    border: 2px solid #f1f5f9;
                    padding: 12px 16px;
                    width: 100%;
                    border-radius: 12px;
                    font-size: 14px;
                    outline: none;
                    transition: all 0.3s ease;
                    color: #1e293b;
                    min-height: 40px;
                    margin-top: 4px;
                    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
                }

                .auth-form input::placeholder {
                    color: #94a3b8;
                }

                .auth-form input.error::placeholder,
                .auth-form select.error option:first-child {
                    color: #dc3545;
                    font-weight: 500;
                }

                .auth-form input:focus,
                .auth-form select:focus,
                .auth-form textarea:focus {
                    border-color: #3b82f6;
                    box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.1), 0 2px 8px rgba(0, 0, 0, 0.1);
                    background-color: #fff;
                    transform: translateY(-1px);
                }

                .auth-form input.error,
                .auth-form select.error,
                .auth-form textarea.error {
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
                    border-radius: 12px;
                    border: none;
                    font-size: 14px;
                    font-weight: 600;
                    padding: 14px 24px;
                    letter-spacing: 0.5px;
                    text-transform: uppercase;
                    transition: all 0.3s ease;
                    cursor: pointer;
                    flex: 1;
                }

                .auth-button.primary {
                    background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
                    color: #FFFFFF;
                    box-shadow: 0 4px 16px rgba(59, 130, 246, 0.3), 0 2px 4px rgba(0, 0, 0, 0.1);
                }

                .auth-button.primary:hover {
                    background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%);
                    transform: translateY(-2px);
                    box-shadow: 0 8px 24px rgba(59, 130, 246, 0.4), 0 4px 8px rgba(0, 0, 0, 0.15);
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

                .notice.compact {
                    padding: 4px 6px;
                    margin: 5px 0 0 0;
                }

                .notice p {
                    color: #856404;
                    font-size: 12px;
                    margin: 0;
                    text-align: center;
                }

                .notice.compact p {
                    font-size: 9px;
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

                .availability-section {
                    width: 100%;
                    display: flex;
                    flex-direction: column;
                    gap: 8px;
                }

                .availability-title {
                    font-size: 12px;
                    font-weight: 600;
                    color: #2c3e50;
                    text-align: center;
                    margin-bottom: 5px;
                }

                .availability-schedule {
                    display: flex;
                    flex-direction: column;
                    gap: 2px;
                    max-height: 100px;
                    overflow-y: none;
                    padding: 2px;
                }

                .day-schedule {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    padding: 3px 6px;
                    border: 1px solid #e9ecef;
                    border-radius: 4px;
                    background-color: #f8f9fa;
                    min-height: 24px;
                }

                .day-header {
                    display: flex;
                    align-items: center;
                    flex: 1;
                }

                .day-label {
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    cursor: pointer;
                    font-weight: 500;
                    color: #495057;
                    font-size: 10px;
                }

                .day-checkbox {
                    width: 12px;
                    height: 12px;
                    accent-color: #2c3e50;
                }

                .day-name {
                    font-weight: 600;
                    min-width: 30px;
                }

                .time-inputs {
                    display: flex;
                    align-items: center;
                    gap: 4px;
                    margin-left: 10px;
                }

                .time-input {
                    padding: 2px 4px !important;
                    border: 1px solid #dee2e6 !important;
                    border-radius: 3px !important;
                    font-size: 9px !important;
                    min-height: 20px !important;
                    width: 50px !important;
                    background-color: white !important;
                    color: #495057 !important;
                }

                .time-input:focus {
                    border-color: #2c3e50 !important;
                    box-shadow: 0 0 0 1px rgba(44, 62, 80, 0.1) !important;
                }

                .time-separator {
                    color: #6c757d;
                    font-weight: bold;
                    font-size: 10px;
                }

                .profile-section {
                    width: 100%;
                    display: flex;
                    flex-direction: column;
                    gap: 8px;
                }

                .profile-title {
                    font-size: 12px;
                    font-weight: 600;
                    color: #2c3e50;
                    text-align: center;
                    margin-bottom: 8px;
                }

                .languages-section {
                    margin-top: 8px;
                }

                .languages-label {
                    font-size: 11px;
                    font-weight: 600;
                    color: #374151;
                    display: block;
                    margin-bottom: 8px;
                    text-align: left;
                }

                .languages-grid {
                    display: grid;
                    grid-template-columns: repeat(2, 1fr);
                    gap: 6px;
                }

                .language-checkbox {
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    cursor: pointer;
                    padding: 4px 6px;
                    border-radius: 4px;
                    background-color: #f8f9fa;
                    border: 1px solid #e9ecef;
                    transition: all 0.3s ease;
                    font-size: 10px;
                }

                .language-checkbox:hover {
                    background-color: #e9ecef;
                    border-color: #2c3e50;
                }

                .checkbox-input {
                    width: 12px;
                    height: 12px;
                    accent-color: #2c3e50;
                }

                .checkbox-label {
                    font-size: 10px;
                    color: #495057;
                    font-weight: 500;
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