import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const LawyerProfile = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [lawyer, setLawyer] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchLawyerProfile = async () => {
            try {
                setLoading(true);
                setError(null); // Clear previous errors
                
                // Get the API base URL - works for both local development and mobile testing
                const getApiUrl = () => {
                    // If running on mobile device testing, use your computer's IP
                    // Replace 'localhost' with your computer's IP address for mobile testing
                    const baseUrl = process.env.NODE_ENV === 'development' 
                        ? (window.location.hostname === 'localhost' 
                            ? 'http://localhost:4000' 
                            : `http://${window.location.hostname}:4000`)
                        : 'http://localhost:4000';
                    return baseUrl;
                };

                const response = await fetch(`${getApiUrl()}/api/auth/avocats/${id}`, {
                    method: 'GET',
                    headers: {
                        'Accept': 'application/json',
                        'Content-Type': 'application/json',
                    },
                });

                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }

                const data = await response.json();
                console.log('Fetched lawyer profile:', data); // Debug log for mobile testing
                setLawyer(data);
            } catch (error) {
                console.error('Error fetching lawyer profile:', error);
                // Add more detailed error logging for mobile debugging
                console.error('Error details:', {
                    message: error.message,
                    stack: error.stack,
                    hostname: window.location.hostname,
                    origin: window.location.origin,
                    lawyerId: id
                });
                setError(`Failed to load lawyer profile: ${error.message}`);
            } finally {
                setLoading(false);
            }
        };

        if (id) {
            fetchLawyerProfile();
        }
    }, [id]);

    if (loading) {
        return (
            <div className="lawyer-profile">
                <Navbar />
                <div className="loading-container">
                    <div className="loading">Loading lawyer profile...</div>
                </div>
                <Footer />
            </div>
        );
    }

    if (error || !lawyer) {
        return (
            <div className="lawyer-profile">
                <Navbar />
                <div className="error-container">
                    <h2>Lawyer Profile Not Available</h2>
                    <p>{error || 'The requested lawyer profile could not be found.'}</p>
                    {error && (
                        <div className="debug-info">
                            <strong>Debug Info:</strong><br/>
                            Hostname: {window.location.hostname}<br/>
                            Origin: {window.location.origin}<br/>
                            Lawyer ID: {id}<br/>
                            {window.location.hostname !== 'localhost' && (
                                <span>📱 Mobile detected - Make sure your backend is accessible at {window.location.hostname}:4000</span>
                            )}
                        </div>
                    )}
                    <div className="error-actions">
                        <button onClick={() => navigate('/lawyers')} className="back-btn">
                            ← Back to Lawyers
                        </button>
                        <button onClick={() => window.location.reload()} className="retry-btn">
                            Try Again
                        </button>
                    </div>
                </div>
                <Footer />
            </div>
        );
    }

    const getAvailabilityDays = () => {
        if (!lawyer.disponibilites) return [];
        return Object.entries(lawyer.disponibilites)
            .filter(([day, schedule]) => schedule.available)
            .map(([day, schedule]) => ({
                day: day.charAt(0).toUpperCase() + day.slice(1),
                startTime: schedule.startTime,
                endTime: schedule.endTime
            }));
    };

    return (
        <div className="lawyer-profile">
            <Navbar />
            
            {/* Breadcrumb Navigation */}
            <div className="breadcrumb">
                <div className="container">
                    <span onClick={() => navigate('/')} className="breadcrumb-link">Welcome</span>
                    <span className="breadcrumb-separator">/</span>
                    <span onClick={() => navigate('/lawyers')} className="breadcrumb-link">Lawyers</span>
                    <span className="breadcrumb-separator">/</span>
                    <span className="breadcrumb-current">{lawyer.ville}</span>
                    <span className="breadcrumb-separator">/</span>
                    <span className="breadcrumb-current">{lawyer.fullName}</span>
                </div>
            </div>

            {/* Header Section with Basic Info */}
            <div className="profile-header">
                <div className="container">
                    <div className="header-content">
                        <div className="lawyer-main-info">
                            <div className="lawyer-avatar-large">
                                {lawyer.avatarUrl ? (
                                    <img 
                                        src={lawyer.avatarUrl} 
                                        alt={lawyer.fullName}
                                        className="avatar-image-large"
                                    />
                                ) : (
                                    <span className="avatar-initial-large">
                                        {lawyer.fullName.charAt(0)}
                                    </span>
                                )}
                                {lawyer.verified && (
                                    <div className="verified-badge-large">✓</div>
                                )}
                            </div>
                            <div className="lawyer-header-info">
                                <h1 className="lawyer-name-large">
                                    {lawyer.fullName}
                                    {lawyer.verified && <span className="verified-text">Verified</span>}
                                </h1>
                                <p className="lawyer-specialty-large">{lawyer.specialites}</p>
                                <p className="lawyer-location-large">📍 {lawyer.ville}</p>
                                {lawyer.anneExperience && (
                                    <div className="experience-info">
                                        <span className="experience-badge-large">
                                            🎓 {lawyer.anneExperience} years of experience
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="main-content">
                <div className="container">
                    <div className="content-grid">
                        {/* Left Column - Main Info */}
                        <div className="main-info">
                            {/* Contact Information */}
                            <div className="info-section">
                                <h2>Contact Information</h2>
                                <div className="contact-details">
                                    <div className="contact-item">
                                        <div className="contact-icon">📧</div>
                                        <div className="contact-content">
                                            <span className="contact-label">Email</span>
                                            <span className="contact-value">{lawyer.email}</span>
                                        </div>
                                    </div>
                                    <div className="contact-item">
                                        <div className="contact-icon">📞</div>
                                        <div className="contact-content">
                                            <span className="contact-label">Phone</span>
                                            <span className="contact-value">{lawyer.phone}</span>
                                        </div>
                                    </div>
                                    <div className="contact-item">
                                        <div className="contact-icon">📍</div>
                                        <div className="contact-content">
                                            <span className="contact-label">Address</span>
                                            <span className="contact-value">
                                                {lawyer.adresseCabinet 
                                                    ? `${lawyer.adresseCabinet}, ${lawyer.ville}, Tunisia`
                                                    : `${lawyer.ville}, Tunisia`
                                                }
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Professional Information */}
                            <div className="info-section">
                                <h2>Professional Information</h2>
                                <div className="professional-details">
                                    <div className="detail-item">
                                        <span className="detail-label">Specialization</span>
                                        <span className="detail-value">{lawyer.specialites || 'Not specified'}</span>
                                    </div>
                                    <div className="detail-item">
                                        <span className="detail-label">Education</span>
                                        <span className="detail-value">{lawyer.diplome}</span>
                                    </div>
                                    {lawyer.adresseCabinet && (
                                        <div className="detail-item">
                                            <span className="detail-label">Cabinet Address</span>
                                            <span className="detail-value">{lawyer.adresseCabinet}</span>
                                        </div>
                                    )}
                                    {lawyer.anneExperience && (
                                        <div className="detail-item">
                                            <span className="detail-label">Years of Experience</span>
                                            <span className="detail-value">{lawyer.anneExperience} years</span>
                                        </div>
                                    )}
                                    {lawyer.langues && lawyer.langues.length > 0 && (
                                        <div className="detail-item">
                                            <span className="detail-label">Languages</span>
                                            <div className="languages-container">
                                                {lawyer.langues.map((langue, index) => (
                                                    <span key={index} className="language-tag-large">
                                                        {langue}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Professional Bio */}
                            {lawyer.bio && (
                                <div className="info-section">
                                    <h2>About</h2>
                                    <div className="bio-content">
                                        <p>{lawyer.bio}</p>
                                    </div>
                                </div>
                            )}

                            {/* Availability Schedule */}
                            {getAvailabilityDays().length > 0 && (
                                <div className="info-section">
                                    <h2>Availability Schedule</h2>
                                    <div className="availability-schedule">
                                        {getAvailabilityDays().map((dayInfo, index) => (
                                            <div key={index} className="schedule-item">
                                                <span className="schedule-day">{dayInfo.day}</span>
                                                <span className="schedule-time">
                                                    {dayInfo.startTime} - {dayInfo.endTime}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Right Column - Map and Actions */}
                        <div className="sidebar-info">
                            {/* Book Appointment Section */}
                            <div className="appointment-section">
                                <h3>Schedule Consultation</h3>
                                <div className="appointment-content">
                                    <p>Ready to get legal advice?</p>
                                    <button className="book-appointment-btn">
                                        📅 Book Appointment
                                    </button>
                                </div>
                            </div>

                            {/* Quick Actions */}
                            <div className="quick-actions">
                                <button 
                                    className="back-to-search"
                                    onClick={() => navigate('/lawyers')}
                                >
                                    ← Back to Search
                                </button>
                                <button className="contact-lawyer">
                                    📧 Contact Lawyer
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <Footer />

            <style jsx>{`
                .lawyer-profile {
                    min-height: 100vh;
                    background: #edfffe;
                    background: linear-gradient(106deg,rgba(237, 255, 254, 1) 0%, rgba(153, 207, 255, 1) 50%, rgba(255, 255, 255, 1) 100%);
                    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                }

                .container {
                    max-width: 1200px;
                    margin: 0 auto;
                    padding: 0 20px;
                }

                .loading-container, .error-container {
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    min-height: 60vh;
                    flex-direction: column;
                }

                .loading {
                    font-size: 1.2rem;
                    color: #64748b;
                }

                .error-container h2 {
                    color: #dc2626;
                    margin-bottom: 15px;
                }

                .error-container p {
                    margin-bottom: 15px;
                    color: #374151;
                }

                .debug-info {
                    background: #f3f4f6;
                    padding: 15px;
                    border-radius: 6px;
                    font-size: 12px;
                    color: #374151;
                    font-family: monospace;
                    margin: 15px 0;
                    border: 1px solid #e5e7eb;
                }

                .error-actions {
                    display: flex;
                    gap: 15px;
                    margin-top: 20px;
                    flex-wrap: wrap;
                }

                .back-btn, .retry-btn {
                    padding: 12px 24px;
                    border: none;
                    border-radius: 8px;
                    cursor: pointer;
                    font-size: 14px;
                    font-weight: 500;
                    transition: all 0.3s ease;
                }

                .back-btn {
                    background: #3182ce;
                    color: white;
                }

                .back-btn:hover {
                    background: #2563eb;
                }

                .retry-btn {
                    background: #059669;
                    color: white;
                }

                .retry-btn:hover {
                    background: #047857;
                }

                .breadcrumb {
                    background: rgba(255, 255, 255, 0.9);
                    padding: 15px 0;
                    border-bottom: 1px solid #e2e8f0;
                    font-size: 14px;
                }

                .breadcrumb-link {
                    color: #3182ce;
                    cursor: pointer;
                    text-decoration: none;
                }

                .breadcrumb-link:hover {
                    text-decoration: underline;
                }

                .breadcrumb-separator {
                    margin: 0 8px;
                    color: #64748b;
                }

                .breadcrumb-current {
                    color: #374151;
                    font-weight: 500;
                }

                .profile-header {
                    width: 100%;
                    background: white;
                    padding: 40px 0;
                    border-bottom: 1px solid #e2e8f0;
                }

                .header-content {
                    display: flex;
                    align-items: center;
                    gap: 30px;
                }

                .lawyer-main-info {
                
                    display: flex;
                    align-items: center;
                    gap: 30px;
                    width: 70%;
                }

                .lawyer-avatar-large {
                    width: 120px;
                    height: 120px;
                    background: linear-gradient(135deg, #3182ce, #2b77cb);
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: white;
                    font-size: 48px;
                    font-weight: 600;
                    flex-shrink: 0;
                    overflow: hidden;
                    position: relative;
                    box-shadow: 0 8px 25px rgba(49, 130, 206, 0.3);
                }

                .avatar-image-large {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                    border-radius: 50%;
                }

                .verified-badge-large {
                    position: absolute;
                    bottom: 5px;
                    right: 5px;
                    background: #059669;
                    color: white;
                    width: 30px;
                    height: 30px;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 14px;
                    font-weight: bold;
                    border: 3px solid white;
                }

                .lawyer-header-info {
                    flex: 1;
                }

                .lawyer-name-large {
                    font-size: 2.5rem;
                    font-weight: 700;
                    color: #1e40af;
                    margin: 0 0 10px 0;
                    display: flex;
                    align-items: center;
                    gap: 15px;
                }

                .verified-text {
                    background: #059669;
                    color: white;
                    padding: 4px 12px;
                    border-radius: 20px;
                    font-size: 14px;
                    font-weight: 500;
                }

                .lawyer-specialty-large {
                    font-size: 1.3rem;
                    color: #3182ce;
                    font-weight: 600;
                    margin: 0 0 8px 0;
                }

                .lawyer-location-large {
                    font-size: 1.1rem;
                    color: #64748b;
                    margin: 0 0 15px 0;
                }

                .experience-badge-large {
                    background: #f0f9ff;
                    color: #1e40af;
                    padding: 8px 16px;
                    border-radius: 25px;
                    font-size: 14px;
                    font-weight: 600;
                    border: 2px solid #e0f2fe;
                }

                .main-content {
                    padding: 40px 0;
                }

                .content-grid {
                    display: grid;
                    grid-template-columns: 2fr 1fr;
                    gap: 40px;
                }

                .info-section {
                    background: white;
                    border-radius: 16px;
                    padding: 30px;
                    margin-bottom: 30px;
                    box-shadow: 0 4px 15px rgba(49, 130, 206, 0.08);
                    border: 1px solid rgba(49, 130, 206, 0.1);
                }

                .info-section h2 {
                    font-size: 1.5rem;
                    font-weight: 600;
                    color: #1e40af;
                    margin: 0 0 25px 0;
                    padding-bottom: 15px;
                    border-bottom: 2px solid #f1f5f9;
                }

                .contact-details {
                    display: flex;
                    flex-direction: column;
                    gap: 20px;
                }

                .contact-item {
                    display: flex;
                    align-items: center;
                    gap: 20px;
                    padding: 20px;
                    background: #f8fafc;
                    border-radius: 12px;
                    border: 1px solid #e2e8f0;
                }

                .contact-icon {
                    width: 50px;
                    height: 50px;
                    background: #3182ce;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 20px;
                    flex-shrink: 0;
                }

                .contact-content {
                    flex: 1;
                    display: flex;
                    flex-direction: column;
                    gap: 5px;
                }

                .contact-label {
                    font-size: 14px;
                    color: #64748b;
                    font-weight: 500;
                }

                .contact-value {
                    font-size: 16px;
                    color: #1e293b;
                    font-weight: 600;
                }

                .contact-action {
                    padding: 10px 20px;
                    background: #3182ce;
                    color: white;
                    border: none;
                    border-radius: 8px;
                    cursor: pointer;
                    font-size: 14px;
                    font-weight: 500;
                    transition: background 0.3s ease;
                }

                .contact-action:hover {
                    background: #2563eb;
                }

                .professional-details {
                    display: flex;
                    flex-direction: column;
                    gap: 20px;
                }

                .detail-item {
                    display: flex;
                    justify-content: space-between;
                    align-items: flex-start;
                    padding: 15px 0;
                    border-bottom: 1px solid #f1f5f9;
                }

                .detail-item:last-child {
                    border-bottom: none;
                }

                .detail-label {
                    font-weight: 600;
                    color: #374151;
                    min-width: 150px;
                }

                .detail-value {
                    color: #1e293b;
                    text-align: right;
                    flex: 1;
                }

                .languages-container {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 8px;
                    justify-content: flex-end;
                }

                .language-tag-large {
                    background: #e0f2fe;
                    color: #1e40af;
                    padding: 6px 12px;
                    border-radius: 20px;
                    font-size: 13px;
                    font-weight: 500;
                    border: 1px solid #bae6fd;
                }

                .availability-schedule {
                    display: flex;
                    flex-direction: column;
                    gap: 12px;
                }

                .schedule-item {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 15px 20px;
                    background: #f0f9ff;
                    border-radius: 8px;
                    border: 1px solid #e0f2fe;
                }

                .schedule-day {
                    font-weight: 600;
                    color: #1e40af;
                }

                .schedule-time {
                    color: #374151;
                    font-weight: 500;
                }

                .bio-content {
                    background: #f8fafc;
                    padding: 20px;
                    border-radius: 8px;
                    border: 1px solid #e2e8f0;
                }

                .bio-content p {
                    color: #374151;
                    line-height: 1.6;
                    margin: 0;
                    font-size: 15px;
                }

                .sidebar-info {
                    display: flex;
                    flex-direction: column;
                    gap: 25px;
                }

                .map-section, .appointment-section {
                    background: white;
                    border-radius: 16px;
                    padding: 25px;
                    box-shadow: 0 4px 15px rgba(49, 130, 206, 0.08);
                    border: 1px solid rgba(49, 130, 206, 0.1);
                }

                .map-section h3, .appointment-section h3 {
                    font-size: 1.2rem;
                    font-weight: 600;
                    color: #1e40af;
                    margin: 0 0 20px 0;
                }

                .appointment-content {
                    text-align: center;
                }

                .appointment-content p {
                    color: #64748b;
                    margin: 0 0 20px 0;
                    font-size: 15px;
                }

                .book-appointment-btn {
                    width: 100%;
                    padding: 18px 24px;
                    background: linear-gradient(135deg, #059669 0%, #047857 100%);
                    color: white;
                    border: none;
                    border-radius: 12px;
                    font-size: 16px;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    box-shadow: 0 4px 16px rgba(5, 150, 105, 0.3);
                }

                .book-appointment-btn:hover {
                    background: linear-gradient(135deg, #047857 0%, #065f46 100%);
                    transform: translateY(-2px);
                    box-shadow: 0 8px 24px rgba(5, 150, 105, 0.4);
                }

                .map-placeholder {
                    width: 100%;
                    height: 200px;
                    background: #f1f5f9;
                    border-radius: 8px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border: 2px dashed #cbd5e1;
                }

                .map-content {
                    text-align: center;
                    color: #64748b;
                }

                .coordinates {
                    font-size: 14px;
                    color: #3182ce;
                    cursor: pointer;
                    margin-top: 8px;
                }

                .quick-actions {
                    display: flex;
                    flex-direction: column;
                    gap: 15px;
                }

                .back-to-search, .contact-lawyer {
                    width: 100%;
                    padding: 15px 20px;
                    border: none;
                    border-radius: 8px;
                    font-size: 14px;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.3s ease;
                }

                .back-to-search {
                    background: #6b7280;
                    color: white;
                }

                .back-to-search:hover {
                    background: #4b5563;
                }

                .contact-lawyer {
                    background: #059669;
                    color: white;
                }

                .contact-lawyer:hover {
                    background: #047857;
                }

                @media (max-width: 768px) {
                    .content-grid {
                        grid-template-columns: 1fr;
                        gap: 25px;
                    }

                    .lawyer-main-info {
                        flex-direction: column;
                        text-align: center;
                        gap: 20px;
                    }

                    .lawyer-name-large {
                        font-size: 2rem;
                        flex-direction: column;
                        gap: 10px;
                    }

                    .contact-item {
                        flex-direction: column;
                        text-align: center;
                        gap: 15px;
                    }

                    .detail-item {
                        flex-direction: column;
                        align-items: flex-start;
                        gap: 8px;
                    }

                    .detail-value {
                        text-align: left;
                    }

                    .languages-container {
                        justify-content: flex-start;
                    }
                }
            `}</style>
        </div>
    );
};

export default LawyerProfile;
