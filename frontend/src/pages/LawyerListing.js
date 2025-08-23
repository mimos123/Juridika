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
        .lawyer-listing {
          min-height: 100vh;
          background: #edfffe;
          background: linear-gradient(106deg,rgba(237, 255, 254, 1) 0%, rgba(153, 207, 255, 1) 50%, rgba(255, 255, 255, 1) 100%);
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          overflow-x: hidden; /* Prevent horizontal overflow */
          scroll-behavior: smooth;
        }

        .container {
          max-width: 1200px;
          margin: 0 auto;
          width: 100%;
          padding: 0 20px;
        }

        .header-section {
          padding: 20px;
          color: white;
        }

        .header-content {
         text-shadow: 0px 0px 8px rgba(0, 0, 0, 0.8);
        margin-top: 50px;
        margin-bottom: 30px;
          text-align: center;
        }

        .page-title {
          font-size: 2.5rem;
          font-weight: 700;
          margin-bottom: 15px;
          line-height: 1.2;
        }

        .page-subtitle {
          font-size: 1.1rem;
          color: rgba(255, 255, 255, 0.9);
          margin: 0;
        }

        .main-content {
          flex: 1;
          padding: 0;
          position: relative;
          min-height: 100vh;
        }

        .container {
          max-width: 1200px;
          margin: 0 auto;
          width: 100%;
          padding: 0 20px;
        }

        .content-layout {
          display: flex;
          min-height: calc(100vh - 200px);
          gap: 20px;
          position: relative;
          align-items: flex-start;
        }

        .filter-sidebar {
          width: 320px;
          flex-shrink: 0;
          background: white;
          border: 1px solid #e2e8f0;
          padding: 30px 25px;
          position: sticky;
          top: 20px;
          height: fit-content;
          max-height: calc(100vh - 40px);
          overflow-y: auto;
          box-shadow: 0 4px 20px rgba(0,0,0,0.1);
          z-index: 100;
          border-radius: 12px;
          transition: all 0.3s ease;
          align-self: flex-start;
        }

        .filter-sidebar::-webkit-scrollbar {
          width: 6px;
        }

        .filter-sidebar::-webkit-scrollbar-track {
          background: #f1f5f9;
          border-radius: 3px;
        }

        .filter-sidebar::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 3px;
        }

        .filter-sidebar::-webkit-scrollbar-thumb:hover {
          background: #94a3b8;
        }

        .sidebar-header {
          margin-bottom: 25px;
          padding-bottom: 20px;
          border-bottom: 1px solid #e2e8f0;
        }

        .sidebar-header h3 {
          font-size: 1.3rem;
          font-weight: 600;
          color: #1e40af;
          margin: 0 0 15px 0;
        }

        .search-form {
          background: transparent;
          border-radius: 0;
          padding: 0;
          border: none;
        }

        .search-column {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .search-field {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .field-label {
          font-size: 14px;
          font-weight: 600;
          color: #374151;
          margin: 0;
        }

        .search-input, .search-select {
          width: 100%;
          padding: 12px 16px;
          border: 2px solid #e2e8f0;
          border-radius: 8px;
          font-size: 14px;
          background: white;
          color: #2d3748;
          outline: none;
          transition: border-color 0.3s ease;
        }

        .search-input:focus, .search-select:focus {
          border-color: #3182ce;
          box-shadow: 0 0 0 3px rgba(49, 130, 206, 0.1);
        }

        .search-input::placeholder {
          color: #a0aec0;
        }

        .search-actions {
          display: flex;
          flex-direction: column;
          gap: 12px;
          margin-top: 10px;
        }

        .search-button, .clear-button {
          width: 100%;
          padding: 12px 20px;
          border: none;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          text-align: center;
        }

        .search-button {
          background: #3182ce;
          color: white;
        }

        .search-button:hover {
          background: #2c5aa0;
        }

        .clear-button {
          background: #6b7280;
          color: white;
        }

        .clear-button:hover {
          background: #4b5563;
        }

        .back-button {
          background: #f3f4f6;
          color: #374151;
          border: 1px solid #d1d5db;
          padding: 8px 16px;
          border-radius: 6px;
          font-size: 13px;
          cursor: pointer;
          transition: all 0.3s ease;
          width: 100%;
        }

        .back-button:hover {
          background: #e5e7eb;
        }

        .results-content {
          flex: 1;
          padding: 30px;
          background: #f8fafc;
          min-height: 100vh;
        }

        .results-header {
          margin-bottom: 25px;
        }

        .results-header h2 {
          color: #1e40af;
          font-size: 1.8rem;
          font-weight: 600;
          margin: 0;
        }

        .lawyers-list {
            width: 100%;
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .lawyer-card {
          background: white;
          border-radius: 12px;
          padding: 25px;
          box-shadow: 0 4px 15px rgba(49, 130, 206, 0.08);
          transition: transform 0.3s ease, box-shadow 0.3s ease;
          border: 1px solid rgba(49, 130, 206, 0.1);
          width: 100%;
        }

        .lawyer-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 12px 32px rgba(49, 130, 206, 0.15);
        }

        .lawyer-content {
          width: 100%;
        }

        .lawyer-header {
          display: flex;
          align-items: flex-start;
          gap: 20px;
          margin-bottom: 20px;
          position: relative;
        }

        .lawyer-avatar {
          width: 60px;
          height: 60px;
          background: linear-gradient(135deg, #3182ce, #2b77cb);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-size: 24px;
          font-weight: 600;
          flex-shrink: 0;
          overflow: hidden;
        }

        .avatar-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
          border-radius: 50%;
        }

        .lawyer-info {
          flex: 1;
        }

        .lawyer-name {
          font-size: 1.4rem;
          font-weight: 600;
          color: #1e40af;
          margin: 0 0 8px 0;
        }

        .lawyer-specialty {
          color: #3182ce;
          font-weight: 500;
          margin: 0 0 5px 0;
          font-size: 16px;
        }

        .lawyer-location {
          color: #64748b;
          font-size: 14px;
          margin: 0;
        }

        .verified-badge {
          background: #1d4ed8;
          color: white;
          width: 25px;
          height: 25px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 12px;
          font-weight: bold;
          position: absolute;
          top: 0;
          right: 0;
        }

        .lawyer-details {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          gap: 20px;
          flex-wrap: wrap;
        }

        .lawyer-contact {
          flex: 1;
        }

        .contact-info {
          font-size: 14px;
          color: #475569;
          margin: 5px 0;
        }

        .availability-info {
          margin-top: 10px;
        }

        .available-day {
          display: inline-block;
          background: #e6f3ff;
          color: #1e40af;
          padding: 3px 8px;
          border-radius: 4px;
          font-size: 11px;
          margin: 2px 6px 2px 0;
          font-weight: 500;
        }

        .lawyer-actions {
          display: flex;
          gap: 12px;
          flex-shrink: 0;
        }

        .contact-btn, .profile-btn {
          padding: 12px 20px;
          border: none;
          border-radius: 6px;
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.3s ease;
          white-space: nowrap;
        }

        .contact-btn {
          background: #3182ce;
          color: white;
        }

        .contact-btn:hover {
          background: #2c5aa0;
        }

        .profile-btn {
          background: transparent;
          color: #3182ce;
          border: 1px solid #3182ce;
        }

        .profile-btn:hover {
          background: #3182ce;
          color: white;
        }

        .error-message {
          background: #fee2e2;
          border: 1px solid #fca5a5;
          border-radius: 8px;
          padding: 20px;
          margin: 20px 0;
          color: #dc2626;
        }

        .error-message h3 {
          margin: 0 0 10px 0;
          color: #dc2626;
        }

        .error-message p {
          margin: 10px 0;
          line-height: 1.5;
        }

        .debug-info {
          background: #f3f4f6;
          padding: 10px;
          border-radius: 4px;
          font-size: 12px;
          color: #374151;
          font-family: monospace;
        }

        .retry-button {
          background: #3182ce;
          color: white;
          border: none;
          padding: 10px 20px;
          border-radius: 6px;
          cursor: pointer;
          margin-top: 10px;
        }

        .retry-button:hover {
          background: #2563eb;
        }

        .loading {
          text-align: center;
          padding: 60px;
          font-size: 1.2rem;
          color: #64748b;
        }

        .no-results {
          text-align: center;
          padding: 60px;
          color: #64748b;
        }

        .no-results h3 {
          font-size: 1.5rem;
          margin-bottom: 10px;
          color: #475569;
        }

        @media (max-width: 768px) {
          .page-title {
            font-size: 2rem;
          }

          .content-layout {
            flex-direction: column;
          }

          .filter-sidebar {
            width: 100%;
            position: static;
            min-height: auto;
            border-right: none;
            border-bottom: 1px solid #e2e8f0;
            padding: 20px;
          }

          .search-actions {
            flex-direction: row;
            gap: 10px;
          }

          .search-button, .clear-button {
            flex: 1;
          }

          .results-content {
          width: 100%;
            padding: 20px;
          }

          .lawyer-header {
            flex-direction: column;
            text-align: center;
          }

          .lawyer-details {
            flex-direction: column;
            align-items: stretch;
          }

          .lawyer-actions {
            justify-content: center;
          }
        }
      `}</style>
    </div>
  );
};

export default LawyerListing;
