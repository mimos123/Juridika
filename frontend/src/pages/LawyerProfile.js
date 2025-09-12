import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import BookingModal from '../components/BookingModal';

const LawyerProfile = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [lawyer, setLawyer] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [bookingOpen, setBookingOpen] = useState(false);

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

    // compute preferred map address: prefer adresseCabinet, otherwise fall back to ville
    const mapAddress = lawyer.adresseCabinet && lawyer.adresseCabinet.trim()
        ? `${lawyer.adresseCabinet}${lawyer.ville ? ', ' + lawyer.ville : ''}, Tunisia`
        : (lawyer.ville && lawyer.ville.trim() ? `${lawyer.ville}, Tunisia` : null);

    const mapsEmbedUrl = mapAddress
        ? `https://www.google.com/maps?q=${encodeURIComponent(mapAddress)}&z=15&output=embed`
        : null;

    const mapsOpenUrl = mapAddress
        ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapAddress)}`
        : null;

    // WhatsApp link: normalize phone and build wa.me URL
    const formatWhatsAppPhone = (raw) => {
        if (!raw) return null;
        let n = String(raw || '').trim();
        // remove non-digits
        n = n.replace(/[^0-9]/g, '');
        if (!n) return null;
        // remove leading international 00
        if (n.startsWith('00')) n = n.slice(2);
        // if starts with 0 and length 9 (e.g., 0XXXXXXXX), remove leading 0 and prefix 216 (Tunisia)
        if (n.length === 9 && n.startsWith('0')) n = '216' + n.slice(1);
        // if length is 8 (local without leading zero), prefix Tunisia code
        if (n.length === 8) n = '216' + n;
        // if already includes country code (>= 11 digits), leave as-is
        return n;
    };

    const whatsappPhone = formatWhatsAppPhone(lawyer.phone);
    const whatsappText = `Bonjour ${lawyer.fullName || ''}, je souhaite prendre rendez-vous pour une consultation.`;
    const whatsappUrl = whatsappPhone ? `https://wa.me/${whatsappPhone}?text=${encodeURIComponent(whatsappText)}` : null;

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
                               
                            </div>
                            <div className="lawyer-header-info">
                                <h1 className="lawyer-name-large">
                                    {lawyer.fullName}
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
                                            <span className="contact-label">Email : </span>
                                            <span className="contact-value">{lawyer.email}</span>
                                        </div>
                                    </div>
                                    <div className="contact-item">
                                        <div className="contact-icon">📞</div>
                                        <div className="contact-content">
                                            <span className="contact-label">Phone : </span>
                                            <span className="contact-value">{lawyer.phone}</span>
                                        </div>
                                    </div>
                                    <div className="contact-item">
                                        <div className="contact-icon">📍</div>
                                        <div className="contact-content">
                                            <span className="contact-label">Address : </span>
                                            <span className="contact-value">
                                                {lawyer.adresseCabinet 
                                                    ? `${lawyer.adresseCabinet}, ${lawyer.ville}`
                                                    : (lawyer.ville || 'Not specified')}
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
                            {/* Map Section: shows office address on an embedded map */}
                            <div className="map-section">
                                <h3>Office Location</h3>
                                                                { mapsEmbedUrl ? (
                                                                        <>
                                                                            <div className="map-frame" style={{ marginTop: 12, height: 220, borderRadius: 10, overflow: 'hidden' }}>
                                                                                <iframe
                                                                                        title="office-map"
                                                                                        width="100%"
                                                                                        height="100%"
                                                                                        frameBorder="0"
                                                                                        style={{ border: 0 }}
                                                                                        loading="lazy"
                                                                                        src={mapsEmbedUrl}
                                                                                        aria-label="Office location map"
                                                                                />
                                                                            </div>
                                                                            <div style={{ marginTop: 8, display:'flex', gap:8 }}>
                                                                                <a href={mapsOpenUrl} target="_blank" rel="noreferrer" className="contact-action">Open in Google Maps</a>
                                                                            </div>
                                                                        </>
                                                                ) : (
                                                                        <p style={{ color: '#6b7280', marginTop: 8 }}>No office address available to show on the map.</p>
                                                                )}
                            </div>

                            {/* Book Appointment Section */}
                            <div className="appointment-section">
                                <h3>Schedule Consultation</h3>
                                <div className="appointment-content">
                                    <p>Ready to get legal advice?</p>
                                    <button
                                        type="button"
                                        className="book-appointment-btn"
                                        onClick={() => setBookingOpen(true)}
                                        aria-haspopup="dialog"
                                    >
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
                                { whatsappUrl ? (
                                    <a href={whatsappUrl} target="_blank" rel="noreferrer" className="contact-lawyer" style={{ display:'inline-block', textDecoration:'none', textAlign:'center' }}>
                                        � Chat on WhatsApp
                                    </a>
                                ) : (
                                    <button className="contact-lawyer" onClick={() => alert('No phone number available to contact this lawyer via WhatsApp') }>
                                        💬 Chat on WhatsApp
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <Footer />
            {/* Booking modal shows when user clicks Book Appointment */}
            <BookingModal
                avocat={lawyer}
                open={bookingOpen}
                onClose={() => setBookingOpen(false)}
            />
            <style>{`
                :root { --navy:#1B263B; --charcoal:#2D2D2D; --gold:#CFAE70; --deep-green:#1D6A5E; --white:#FFFFFF; --light:#F4F4F4 }

                .lawyer-profile { min-height:100vh; background:var(--light); font-family:'Inter','Merriweather',sans-serif; color:var(--charcoal); }
                .container { max-width:1200px; margin:0 auto; padding:0 20px; }

                .breadcrumb { background: rgba(255,255,255,0.95); padding:12px 0; border-bottom:2px solid var(--gold); }
                .breadcrumb-link { color:var(--navy); font-weight:700; cursor:pointer; }
                .breadcrumb-link:hover { color:var(--gold); }

                .profile-header { width:100%; background:var(--white); padding:36px 0; border-bottom:2px solid var(--gold); box-shadow:0 6px 30px rgba(27,38,59,0.06); }
                .header-content { display:flex; gap:30px; align-items:center; }
                .lawyer-main-info { display:flex; gap:28px; align-items:center; width:100%; }

                .lawyer-avatar-large { width:120px; height:120px; border-radius:50%; background:linear-gradient(135deg,var(--navy),var(--charcoal)); display:flex; align-items:center; justify-content:center; color:var(--white); font-size:44px; font-weight:800; border:4px solid var(--gold); box-shadow:0 12px 30px rgba(27,38,59,0.12); position:relative; overflow:hidden; }
                .lawyer-avatar-large img, .avatar-image-large { width:100%; height:100%; object-fit:cover; display:block; border-radius:50%; max-width:120px; max-height:120px; }
                .verified-badge-large { position:absolute; bottom:6px; right:6px; background:var(--deep-green); color:var(--white); width:30px; height:30px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-weight:800; border:2px solid var(--white); }

                .lawyer-name-large { font-size:2.25rem; font-weight:800; color:var(--navy); margin:0; font-family:'Merriweather',serif; }
                .lawyer-specialty-large { color:var(--gold); font-weight:700; margin:6px 0; }
                .lawyer-location-large { color:var(--charcoal); font-weight:600; }

                .main-content { padding:36px 0; }
                .content-grid { display:grid; grid-template-columns:2fr 1fr; gap:36px; }

                .info-section { background:var(--white); padding:24px; border-radius:12px; border:1px solid var(--light); box-shadow:0 8px 30px rgba(27,38,59,0.04); }
                .info-section h2 { font-size:1.4rem; color:var(--navy); margin:0 0 18px; padding-bottom:12px; border-bottom:2px solid var(--gold); }

                .contact-item { display:flex; gap:18px; align-items:center; padding:14px; background:var(--light); border-radius:10px; border:1px solid var(--gold); }
                .contact-icon { width:48px; height:48px; border-radius:50%; background:var(--navy); color:var(--white); display:flex; align-items:center; justify-content:center; }
                .contact-label { font-weight:700; color:var(--charcoal); }
                .contact-value { color:var(--navy); }
                .contact-action { background:var(--gold); color:var(--navy); padding:10px 16px; border-radius:10px; border:none; font-weight:800; }
                .contact-action:hover { background:#B8965C; }

                .detail-item { display:flex; justify-content:space-between; gap:12px; padding:10px 0; border-bottom:1px solid rgba(207,174,112,0.12); }
                .detail-label { font-weight:700; color:var(--navy); }
                .detail-value { color:var(--charcoal); font-weight:600; }

                .language-tag-large { background:var(--light); color:var(--navy); padding:6px 10px; border-radius:999px; border:1px solid var(--gold); font-weight:700; }

                .appointment-section, .map-section { background:var(--white); padding:18px; border-radius:12px; border:1px solid var(--light); box-shadow:0 8px 24px rgba(27,38,59,0.04); }
                .appointment-content p { color:var(--charcoal); }
                .book-appointment-btn { width:100%; background:var(--gold); color:var(--navy); padding:14px; border-radius:12px; border:none; font-weight:800; box-shadow:0 8px 24px rgba(207,174,112,0.2); }
                .book-appointment-btn:hover { background:#B8965C; transform:translateY(-2px); }

                /* Quick actions layout: keep Back and Contact buttons identical and inline */
                .quick-actions { display:flex; gap:12px; align-items:center; margin-top:12px; }
                .quick-actions .back-to-search, .quick-actions .contact-lawyer {
                    width:180px;
                    display:inline-flex;
                    align-items:center;
                    justify-content:flex-start;
                    padding:10px 14px;
                    border-radius:12px;
                    font-weight:700;
                    color:var(--white);
                    text-decoration:none;
                    border:none;
                }
                .quick-actions .back-to-search { background:var(--charcoal); }
                .quick-actions .contact-lawyer { background:#25D366; box-shadow: 0 8px 20px rgba(37,211,102,0.12); }
                @media (max-width:768px) {
                    .quick-actions { flex-direction:column; align-items:stretch; }
                    .quick-actions .back-to-search, .quick-actions .contact-lawyer { width:100%; justify-content:flex-start; }
                }

                .bio-content, .availability-schedule { background:var(--light); padding:14px; border-radius:8px; border:1px solid var(--gold); }

                @media (max-width:768px) {
                    .content-grid { grid-template-columns:1fr; }
                    .header-content { flex-direction:column; text-align:center; gap:16px; }
                    .lawyer-name-large { font-size:1.6rem; }
                }
            `}</style>
        </div>
    );
};

export default LawyerProfile;
