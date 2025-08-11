import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';

const Homepage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState('');
  const [cities, setCities] = useState(['All Cities']);
  const [loadingCities, setLoadingCities] = useState(true);
  const navigate = useNavigate();

  // Specialties available - Updated to match database values
  const specialties = [
    'All Specialties',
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

  const handleSearch = (e) => {
    e.preventDefault();
    
    // Build search parameters
    const params = new URLSearchParams();
    if (searchQuery) params.set('search', searchQuery);
    if (selectedCity && selectedCity !== 'All Cities') params.set('city', selectedCity);
    if (selectedSpecialty && selectedSpecialty !== 'All Specialties') params.set('specialty', selectedSpecialty);
    
    // Navigate to lawyer listing page
    navigate(`/lawyers?${params.toString()}`);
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
          
          <div className="browse-section">
            <p className="browse-text">Or browse all available lawyers</p>
            <button 
              type="button" 
              className="browse-button"
              onClick={() => navigate('/lawyers')}
            >
              Browse All Lawyers
            </button>
          </div>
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

        .browse-section {
          text-align: center;
          margin-top: 25px;
          padding-top: 25px;
          border-top: 1px solid rgba(49, 130, 206, 0.1);
        }

        .browse-text {
          color: #64748b;
          font-size: 14px;
          margin: 0 0 15px 0;
        }

        .browse-button {
          background: linear-gradient(135deg, #3182ce, #2b77cb);
          color: white;
          border: none;
          padding: 15px 30px;
          border-radius: 8px;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 4px 15px rgba(49, 130, 206, 0.2);
        }

        .browse-button:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(49, 130, 206, 0.3);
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
        }
      `}</style>
    </div>
  );
};

export default Homepage;
