import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import BookingModal from '../components/BookingModal';

const LawyerListing = () => {
  const [bookingOpen, setBookingOpen] = useState(false);
  const [selectedAvocat, setSelectedAvocat] = useState(null);
  const [avocats, setAvocats] = useState([]);
  const [filteredAvocats, setFilteredAvocats] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();

  // Get search parameters from URL or location state
  const searchParams = new URLSearchParams(location.search);
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [selectedCity, setSelectedCity] = useState(searchParams.get('city') || '');
  const [selectedSpecialty, setSelectedSpecialty] = useState(searchParams.get('specialty') || '');

  // Specialties available - Updated to match database values
  const specialties = [
    'All Specialties',
    'Droit Civil',
    'Droit Pénal', 
    'Droit Commercial',
    'Droit du Travail',
    'Droit Fiscal',
    'Droit Immobilier',
    'Civil Law',
    'Criminal Law',
    'Corporate Law',
    'Family Law',
    'Intellectual Property',
    'Labor Law',
    'Tax Law',
    'Real Estate Law'
  ];

  const cities = [
    'All Cities',
    'Ariana',
    'Béja',
    'Ben Arous',
    'Bizerte',
    'Gabès',
    'Gafsa',
    'Jendouba',
    'Kairouan',
    'Kasserine',
    'Kebili',
    'Kef',
    'Mahdia',
    'Manouba',
    'Médenine',
    'Monastir',
    'Nabeul',
    'Sfax',
    'Sidi Bouzid',
    'Siliana',
    'Sousse',
    'Tataouine',
    'Tozeur',
    'Tunis',
    'Zaghouan'
  ];

  // Fetch avocats from database
  useEffect(() => {
    const fetchAvocats = async () => {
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

        const response = await fetch(`${getApiUrl()}/api/auth/avocats`, {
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
        console.log('Fetched lawyers:', data); // Debug log for mobile testing
        
        // Filter only verified avocats for public display
        const verifiedAvocats = data.filter(avocat => avocat.verified === true);
        
        setAvocats(verifiedAvocats);
        setFilteredAvocats(verifiedAvocats);
      } catch (error) {
        console.error('Error fetching avocats:', error);
        // Add more detailed error logging for mobile debugging
        console.error('Error details:', {
          message: error.message,
          stack: error.stack,
          hostname: window.location.hostname,
          origin: window.location.origin
        });
        
        // Set error state for display
        setError(`Failed to load lawyers: ${error.message}`);
        // Set empty array if API fails
        setAvocats([]);
        setFilteredAvocats([]);
      } finally {
        setLoading(false);
      }
    };

    fetchAvocats();
  }, []);

  // Filter avocats based on search and filters
  useEffect(() => {
    let filtered = avocats;

    // Filter by search query (name or specialty)
    if (searchQuery) {
      filtered = filtered.filter(avocat =>
        avocat.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (avocat.specialites && avocat.specialites.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }

    // Filter by city
    if (selectedCity && selectedCity !== 'All Cities') {
      filtered = filtered.filter(avocat => avocat.ville === selectedCity);
    }

    // Filter by specialty
    if (selectedSpecialty && selectedSpecialty !== 'All Specialties') {
      filtered = filtered.filter(avocat => 
        avocat.specialites && avocat.specialites.includes(selectedSpecialty)
      );
    }

    setFilteredAvocats(filtered);
  }, [searchQuery, selectedCity, selectedSpecialty, avocats]);

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCity('');
    setSelectedSpecialty('');
    navigate('/lawyers');
  };

  const handleSearch = (e) => {
    e.preventDefault();
    // Update URL with search parameters
    const params = new URLSearchParams();
    if (searchQuery) params.set('search', searchQuery);
    if (selectedCity && selectedCity !== 'All Cities') params.set('city', selectedCity);
    if (selectedSpecialty && selectedSpecialty !== 'All Specialties') params.set('specialty', selectedSpecialty);
    
    navigate(`/lawyers?${params.toString()}`);
  };

  return (
    
    <div className="lawyer-listing">
      
      {/* Header Section */}
      <section className="header-section">
              <Navbar/>
        <div className="container">
          <div className="header-content">
            <h1 className="page-title">Find Legal Professionals</h1>
            <p className="page-subtitle">Browse verified lawyers in Tunisia</p>
          </div>
        </div>
      </section>

      {/* Main Content Section with Sidebar Layout */}
      <section className="main-content">
        <div className="container">
          <div className="content-layout">
            {/* Left Sidebar - Search Filter */}
            <aside className="filter-sidebar">
              <div className="sidebar-header">
                <h3>Filter Lawyers</h3>
                <button 
                  onClick={() => navigate('/')} 
                  className="back-button"
                >
                  ← Back to Home
                </button>
              </div>
              
              <form onSubmit={handleSearch} className="search-form">
                <div className="search-column">
                  <div className="search-field">
                    <label className="field-label">Search by Name</label>
                    <input
                      type="text"
                      placeholder="Search lawyers by name..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="search-input"
                    />
                  </div>
                  
                  <div className="search-field">
                    <label className="field-label">Specialty</label>
                    <select
                      value={selectedSpecialty}
                      onChange={(e) => setSelectedSpecialty(e.target.value)}
                      className="search-select"
                    >
                      <option value="">All Specialties</option>
                      {specialties.slice(1).map(specialty => (
                        <option key={specialty} value={specialty}>
                          {specialty}
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  <div className="search-field">
                    <label className="field-label">City</label>
                    <select
                      value={selectedCity}
                      onChange={(e) => setSelectedCity(e.target.value)}
                      className="search-select"
                    >
                      <option value="">All Cities</option>
                      {cities.slice(1).map(city => (
                        <option key={city} value={city}>
                          {city}
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  <div className="search-actions">
                    <button type="submit" className="search-button">
                      🔍 Search
                    </button>
                    
                    <button type="button" className="clear-button" onClick={clearFilters}>
                      Clear Filters
                    </button>
                  </div>
                </div>
              </form>
            </aside>

            {/* Right Content - Results */}
            <main className="results-content">
              <div className="results-header">
            <h4> WE Found {filteredAvocats.length} Lawyers</h4>
              </div>
              
              {loading ? (
                <div className="loading">Loading lawyers...</div>
              ) : error ? (
                <div className="error-message">
                  <h3>Unable to load lawyers</h3>
                  <p>{error}</p>
                  <p className="debug-info">
                    <strong>Debug Info:</strong><br/>
                    Hostname: {window.location.hostname}<br/>
                    Origin: {window.location.origin}<br/>
                    {window.location.hostname !== 'localhost' && (
                      <span>📱 Mobile detected - Make sure your backend is accessible at {window.location.hostname}:4000</span>
                    )}
                  </p>
                  <button 
                    className="retry-button"
                    onClick={() => window.location.reload()}
                  >
                    Try Again
                  </button>
                </div>
              ) : filteredAvocats.length > 0 ? (
                <div className="lawyers-list">
                  {filteredAvocats.map(avocat => (
                    <div 
                      key={avocat._id} 
                      className="lawyer-card"
                      onClick={() => navigate(`/lawyer/${avocat._id}`)}
                      style={{ cursor: 'pointer' }}
                    >
                      <div className="lawyer-content">
                        <div className="lawyer-header">
                          <div className="lawyer-avatar">
                            {avocat.avatarUrl ? (
                              <img 
                                src={avocat.avatarUrl} 
                                alt={avocat.fullName}
                                className="avatar-image"
                              />
                            ) : (
                              <span className="avatar-initial">
                                {avocat.fullName.charAt(0)}
                              </span>
                            )}
                          </div>
                          <div className="lawyer-info">
                            <h3 className="lawyer-name">{avocat.fullName}</h3>
                            <p className="lawyer-specialty">{avocat.specialites}</p>
                            <p className="lawyer-location">📍 {avocat.ville}</p>
                            
                            {/* Experience and Languages Section */}
                            <div className="lawyer-meta">
                              {avocat.anneExperience && (
                                <span className="experience-badge">
                                  🎓 {avocat.anneExperience} years exp.
                                </span>
                              )}
                              {avocat.langues && avocat.langues.length > 0 && (
                                <div className="languages-info">
                                  <span className="languages-label">🗣️ Languages: </span> 
                                  
                                    {avocat.langues.map((langue, index) => (
                                      <span key={index} className="language-tag">
                                        {langue} ,
                                      </span>
                                    ))}
                                  </div>
                                )}
                              </div>
                          </div>
                        </div>
                        
                        <div className="lawyer-details">
                          <div className="lawyer-contact">
                            <p className="contact-info">📧 {avocat.email}</p>
                            <p className="contact-info">📞 {avocat.phone}</p>
                          </div>
                          
                          <div className="lawyer-actions">
                            <button 
                              className="contact-btn"
                              onClick={e => {
                                e.stopPropagation();
                                setSelectedAvocat(avocat);
                                setBookingOpen(true);
                              }}
                            >
                              Book Appointment
                            </button>
                            <button 
                              className="profile-btn"
                              onClick={(e) => {
                                e.stopPropagation();
                                navigate(`/lawyer/${avocat._id}`);
                              }}
                            >
                              View Profile
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="no-results">
                  <h3>No lawyers found</h3>
                  <p>Try adjusting your search criteria or filters.</p>
                </div>
              )}
            </main>
          </div>
        </div>
      </section>

      <Footer />
  <BookingModal avocat={selectedAvocat} open={bookingOpen} onClose={() => setBookingOpen(false)} />

      <style jsx>{`
        :root {
          --navy: #1B263B;
          --charcoal: #2D2D2D;
          --gold: #CFAE70;
          --deep-green: #1D6A5E;
          --white: #FFFFFF;
          --light-gray: #F4F4F4;
        }

        .lawyer-listing {
          min-height: 100vh;
          background: var(--light-gray);
          font-family: 'Inter', 'Merriweather', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          overflow-x: hidden;
        }

        .container { max-width: 1200px; margin: 0 auto; width: 100%; padding: 0 20px; }

        .header-section { background: var(--navy); padding: 28px 0; color: var(--white); }
        .header-content { text-align: center; margin: 24px 0; }
        .page-title { font-size: 2.5rem; font-weight: 800; color: var(--gold); margin: 0 0 8px; font-family: 'Merriweather', serif; }
        .page-subtitle { color: rgba(255,255,255,0.9); margin: 0; font-weight: 600; }

        .content-layout { display:flex; gap:20px; align-items:flex-start; padding: 30px 0; }

        .filter-sidebar {
          width: 320px; background: var(--white); border: 1px solid var(--light-gray); padding: 28px; position: sticky; top: 20px; border-radius: 12px; box-shadow: 0 8px 30px rgba(27,38,59,0.06);
        }

        .sidebar-header h3 { font-size:1.2rem; font-weight:800; color:var(--navy); margin:0 0 12px 0; }
        .field-label { color: var(--navy); font-weight:700; margin-bottom:6px; }

        .search-input, .search-select { width:100%; padding:14px 16px; border:1px solid var(--light-gray); border-radius:10px; background:var(--white); color:var(--charcoal); font-size:15px; }
        .search-input:focus, .search-select:focus { outline:none; border-color:var(--navy); box-shadow:0 0 0 6px rgba(27,38,59,0.04); }

        .search-actions { display:flex; flex-direction:column; gap:12px; margin-top:12px; }
        .search-button { background:var(--gold); color:var(--navy); padding:12px; border-radius:10px; border:none; font-weight:800; cursor:pointer; }
        .search-button:hover { background:#B8965C; }
        .clear-button { background:var(--deep-green); color:var(--white); padding:12px; border-radius:10px; border:none; font-weight:800; }
        .clear-button:hover { background:#155448; }

        .back-button { background:var(--light-gray); color:var(--charcoal); padding:10px; border-radius:8px; border:1px solid #e8e8e8; width:100%; }

        .results-content { flex:1; background:var(--white); padding:28px; border-radius:12px; box-shadow:0 8px 30px rgba(27,38,59,0.04); min-height: 60vh; }

        .results-header h4 { margin:0 0 12px 0; color:var(--charcoal); font-weight:700; }

        .lawyers-list { display:flex; flex-direction:column; gap:18px; }

        .lawyer-card { background:var(--white); border-radius:14px; padding:22px; border:1px solid var(--light-gray); box-shadow:0 6px 20px rgba(27,38,59,0.04); transition:transform .18s ease, box-shadow .18s ease; }
        .lawyer-card:hover { transform:translateY(-4px); box-shadow:0 16px 40px rgba(27,38,59,0.08); border-color:var(--gold); }

        .lawyer-header { display:flex; gap:18px; align-items:flex-start; }
        .lawyer-avatar { width:64px; height:64px; border-radius:50%; background:linear-gradient(135deg,var(--navy),var(--charcoal)); display:flex; align-items:center; justify-content:center; color:var(--white); font-weight:800; font-size:20px; border:3px solid var(--gold); }
        .avatar-image { width:100%; height:100%; object-fit:cover; border-radius:50%; }

        .lawyer-name { font-size:1.25rem; color:var(--navy); font-weight:800; margin:0; }
        .lawyer-specialty { color:var(--gold); font-weight:700; margin:6px 0; }
        .lawyer-location { color:var(--deep-green); font-weight:700; }

        .verified-badge { position:absolute; top:8px; right:8px; background:var(--deep-green); color:var(--white); width:26px; height:26px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-weight:800; }

        .lawyer-details { display:flex; justify-content:space-between; gap:20px; align-items:center; margin-top:14px; flex-wrap:wrap; }
        .contact-info { color:var(--charcoal); margin:4px 0; }

        .lawyer-actions { display:flex; gap:12px; }
        .contact-btn { background:var(--gold); color:var(--navy); padding:10px 14px; border-radius:10px; border:none; font-weight:800; }
        .contact-btn:hover { background:#B8965C; }
        .profile-btn { background:transparent; color:var(--navy); border:2px solid var(--navy); padding:10px 14px; border-radius:10px; font-weight:700; }
        .profile-btn:hover { background:var(--navy); color:var(--white); }

        .error-message { background:#fff6f0; border:1px solid #ffd9c2; padding:16px; border-radius:8px; color:#9b2c00; }

        .loading, .no-results { text-align:center; padding:60px; color:var(--charcoal); }

        @media (max-width:768px) {
          .content-layout { flex-direction:column; }
          .filter-sidebar { width:100%; position:static; }
          .results-content { margin-top:12px; }
          .lawyer-header { flex-direction:column; align-items:center; text-align:center; }
          .lawyer-details { flex-direction:column; align-items:center; }
          .lawyer-actions { justify-content:center; }
        }
      `}</style>
    </div>
  );
};

export default LawyerListing;
