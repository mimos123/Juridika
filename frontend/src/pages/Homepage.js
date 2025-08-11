import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';

const Homepage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState('');
  const [avocats, setAvocats] = useState([]);
  const [filteredAvocats, setFilteredAvocats] = useState([]);
  const [loading, setLoading] = useState(false);
  const [cities, setCities] = useState(['All Cities']);
  const [loadingCities, setLoadingCities] = useState(true);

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

  // Fetch Tunisian municipalities/governorates
  useEffect(() => {
    const fetchCities = async () => {
      setLoadingCities(true);
      
      // Use hardcoded list of all Tunisian governorates since API has CORS issues
      const tunisianGovernorates = [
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
      
      // Simulate a brief loading time
      setTimeout(() => {
        setCities(tunisianGovernorates);
        setLoadingCities(false);
      }, 500);
    };

    fetchCities();
  }, []);

  // Fetch avocats from database
  useEffect(() => {
    const fetchAvocats = async () => {
      try {
        setLoading(true);
        const response = await fetch('http://localhost:4000/api/auth/avocats', {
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
        
        // Filter only verified avocats for public display
        const verifiedAvocats = data.filter(avocat => avocat.verified === true);
        
        setAvocats(verifiedAvocats);
        setFilteredAvocats(verifiedAvocats);
      } catch (error) {
        console.error('Error fetching avocats:', error);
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

    console.log('Filtering results:', {
      searchQuery,
      selectedCity,
      selectedSpecialty,
      totalAvocats: avocats.length,
      filteredCount: filtered.length,
      specialitiesSample: avocats.slice(0, 3).map(a => a.specialites)
    });

    setFilteredAvocats(filtered);
  }, [searchQuery, selectedCity, selectedSpecialty, avocats]);

  const handleSearch = (e) => {
    e.preventDefault();
    // Search is handled by useEffect
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCity('');
    setSelectedSpecialty('');
  };

  return (
    <div className="homepage">
      <Navbar />
      
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <div className="hero-text">
            <h1 className="hero-title">Find the Right Lawyer for You !</h1>
            <p className="hero-subtitle">
              Select your lawyer and choose the date and time of your consultation. It's that simple!
            </p>
          </div>
          <div className="hero-illustration">
            ⚖️
          </div>
        </div>
            
        {/* Search Form */}
        <div className="search-form">
          <div className="search-container">
            <div className="search-row">
              <div className="search-field">
                <input
                  type="text"
                  placeholder="Search lawyers by name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="search-input"
                />
              </div>
              
              <div className="search-field">
                <select
                  value={selectedSpecialty}
                  onChange={(e) => setSelectedSpecialty(e.target.value)}
                  className="search-select"
                >
                  <option value="">Specialty</option>
                  {specialties.slice(1).map(specialty => (
                    <option key={specialty} value={specialty}>
                      {specialty}
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="search-field">
                <div className="location-field">
                  🇹🇳
                  <select
                    value={selectedCity}
                    onChange={(e) => setSelectedCity(e.target.value)}
                    className="search-select location-select"
                    disabled={loadingCities}
                  >
                    <option value="">Tunisia</option>
                    {!loadingCities && cities.slice(1).map(city => (
                      <option key={city} value={city}>
                        {city}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              
              <button type="submit" className="search-button" onClick={handleSearch}>
                🔍
              </button>
              
              <button type="button" className="clear-button" onClick={clearFilters}>
                Clear
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Results Section */}
      <section className="results-section">
        <div className="container">
          <div className="results-header">
            <h2>Available Lawyers ({filteredAvocats.length})</h2>
          </div>
          
          {loading ? (
            <div className="loading">Loading lawyers...</div>
          ) : filteredAvocats.length > 0 ? (
            <div className="lawyers-grid">
              {filteredAvocats.map(avocat => (
                <div key={avocat._id} className="lawyer-card">
                  <div className="lawyer-header">
                    <div className="lawyer-avatar">
                      {avocat.fullName.charAt(0)}
                    </div>
                    <div className="lawyer-info">
                      <h3 className="lawyer-name">{avocat.fullName}</h3>
                      <p className="lawyer-specialty">{avocat.specialites}</p>
                      <p className="lawyer-location">📍 {avocat.ville}</p>
                    </div>
                    {avocat.verified && (
                      <div className="verified-badge">✓</div>
                    )}
                  </div>
              
                  
                  <div className="lawyer-contact">
                    <p className="contact-info">📧 {avocat.email}</p>
                    <p className="contact-info">📞 {avocat.phone}</p>
                  </div>
                  
                  <div className="lawyer-actions">
                    <button className="contact-btn">Contact</button>
                    <button className="profile-btn">View Profile</button>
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
        </div>
      </section>

      <style jsx>{`
        .homepage {
          min-height: 100vh;
          background: linear-gradient(135deg, #e6f3ff 0%, #f0f8ff 100%);
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        }

        .hero-section {
          background: linear-gradient(135deg, #3182ce 0%, #2b77cb 100%);
          padding: 40px 20px 0;
          color: white;
        }

        .hero-content {
          max-width: 1200px;
          margin: 0 auto;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 40px 0;
        }

        .hero-text {
          flex: 1;
          max-width: 600px;
        }

        .hero-title {
          font-size: 2.5rem;
          font-weight: 700;
          color: white;
          margin-bottom: 20px;
          line-height: 1.2;
        }

        .hero-subtitle {
          font-size: 1.1rem;
          color: rgba(255, 255, 255, 0.9);
          line-height: 1.6;
          margin-bottom: 0;
        }

        .hero-illustration {
          font-size: 8rem;
          margin-left: 40px;
        }

        .nav-tabs {
          max-width: 1200px;
          margin: 0 auto;
          display: flex;
          border-bottom: 1px solid rgba(255, 255, 255, 0.3);
          margin-bottom: 30px;
        }

        .tab {
          padding: 15px 25px;
          cursor: pointer;
          border-bottom: 3px solid transparent;
          color: rgba(255, 255, 255, 0.7);
          font-weight: 500;
          transition: all 0.3s ease;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .tab.active {
          color: white;
          border-bottom-color: #60a5fa;
        }

        .tab:hover {
          color: white;
        }

        .search-form {
          max-width: 1200px;
          margin: 0 auto;
          background: white;
          border-radius: 12px;
          padding: 30px;
          box-shadow: 0 8px 32px rgba(49, 130, 206, 0.15);
          margin-bottom: 40px;
          border: 1px solid rgba(49, 130, 206, 0.1);
        }

        .search-container {
          width: 100%;
        }

        .search-row {
          display: flex;
          gap: 15px;
          align-items: center;
        }

        .search-field {
          flex: 1;
          min-width: 150px;
        }

        .search-input, .search-select {
          width: 100%;
          padding: 15px 20px;
          border: 2px solid #e2e8f0;
          border-radius: 8px;
          font-size: 16px;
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

        .location-field {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 15px 20px;
          border: 2px solid #e2e8f0;
          border-radius: 8px;
          background: white;
        }

        .location-select {
          border: none;
          padding: 0;
          background: transparent;
          flex: 1;
        }

        .search-button {
          background: #3182ce;
          color: white;
          border: none;
          padding: 15px 25px;
          border-radius: 8px;
          font-size: 18px;
          cursor: pointer;
          transition: background 0.3s ease;
          min-width: 60px;
        }

        .search-button:hover {
          background: #2c5aa0;
        }

        .clear-button {
          background: #6b7280;
          color: white;
          border: none;
          padding: 15px 20px;
          border-radius: 8px;
          font-size: 14px;
          cursor: pointer;
          transition: background 0.3s ease;
          min-width: 80px;
        }

        .clear-button:hover {
          background: #4b5563;
        }

        .results-section {
          max-width: 1200px;
          margin: 0 auto;
          padding: 40px 20px;
        }

        .container {
          width: 100%;
        }

        .results-header {
          margin-bottom: 30px;
        }

        .results-header h2 {
          color: #1e40af;
          font-size: 1.8rem;
          font-weight: 600;
          margin: 0;
        }

        .lawyers-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
          gap: 25px;
        }

        .lawyer-card {
          background: white;
          border-radius: 12px;
          padding: 25px;
          box-shadow: 0 4px 15px rgba(49, 130, 206, 0.08);
          transition: transform 0.3s ease, box-shadow 0.3s ease;
          border: 1px solid rgba(49, 130, 206, 0.1);
        }

        .lawyer-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 12px 32px rgba(49, 130, 206, 0.15);
        }

        .lawyer-header {
          display: flex;
          align-items: flex-start;
          gap: 15px;
          margin-bottom: 20px;
          position: relative;
        }

        .lawyer-avatar {
          width: 50px;
          height: 50px;
          background: linear-gradient(135deg, #3182ce, #2b77cb);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-size: 18px;
          font-weight: 600;
          flex-shrink: 0;
        }

        .lawyer-info {
          flex: 1;
        }

        .lawyer-name {
          font-size: 1.2rem;
          font-weight: 600;
          color: #1e40af;
          margin: 0 0 5px 0;
        }

        .lawyer-specialty {
          color: #3182ce;
          font-weight: 500;
          margin: 0 0 5px 0;
          font-size: 14px;
        }

        .lawyer-location {
          color: #64748b;
          font-size: 13px;
          margin: 0;
        }

        .verified-badge {
          background: #1d4ed8;
          color: white;
          width: 20px;
          height: 20px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 10px;
          font-weight: bold;
          position: absolute;
          top: 0;
          right: 0;
        }

        .lawyer-stats {
          display: flex;
          gap: 20px;
          margin-bottom: 15px;
          padding: 15px 0;
          border-top: 1px solid rgba(49, 130, 206, 0.1);
        }

        .stat {
          text-align: center;
          flex: 1;
        }

        .stat-value {
          display: block;
          font-size: 1rem;
          font-weight: 600;
          color: #1e40af;
        }

        .stat-label {
          display: block;
          font-size: 11px;
          color: #64748b;
          margin-top: 2px;
        }

        .lawyer-contact {
          margin-bottom: 20px;
        }

        .contact-info {
          font-size: 13px;
          color: #475569;
          margin: 3px 0;
        }

        .lawyer-actions {
          display: flex;
          gap: 10px;
        }

        .contact-btn, .profile-btn {
          flex: 1;
          padding: 10px 15px;
          border: none;
          border-radius: 6px;
          font-size: 13px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.3s ease;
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

        .loading {
          text-align: center;
          padding: 60px;
          font-size: 1.1rem;
          color: #64748b;
        }

        .no-results {
          text-align: center;
          padding: 60px;
          color: #64748b;
        }

        .no-results h3 {
          font-size: 1.4rem;
          margin-bottom: 10px;
          color: #475569;
        }

        @media (max-width: 768px) {
          .hero-content {
            flex-direction: column;
            text-align: center;
          }

          .hero-illustration {
            margin-left: 0;
            margin-top: 20px;
            font-size: 4rem;
          }

          .hero-title {
            font-size: 2rem;
          }

          .nav-tabs {
            overflow-x: auto;
            flex-wrap: nowrap;
          }

          .search-row {
            flex-direction: column;
          }

          .search-field {
            width: 100%;
          }

          .lawyers-grid {
            grid-template-columns: 1fr;
          }

          .lawyer-actions {
            flex-direction: column;
          }
        }
      `}</style>
    </div>
  );
};

export default Homepage;
