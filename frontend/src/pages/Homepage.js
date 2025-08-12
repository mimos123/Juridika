import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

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
            <img 
              src="/4573270.jpg" 
              alt="Legal Consultation Illustration" 
              className="hero-image"
            />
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

      {/* Why Choose Juridika Section */}
      <section className="features-section">
        <div className="features-container">
          <div className="section-header">
            <h2 className="features-title">Why choose Juridika?</h2>
            <p className="features-subtitle">Connect with qualified legal professionals through our modern platform</p>
            <div className="title-underline"></div>
          </div>
          
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon-wrapper">
                <div className="feature-icon">
                  <svg width="40" height="40" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 12C14.7614 12 17 9.76142 17 7C17 4.23858 14.7614 2 12 2C9.23858 2 7 4.23858 7 7C7 9.76142 9.23858 12 12 12Z" fill="white"/>
                    <path d="M12 14C7.58172 14 4 17.5817 4 22H20C20 17.5817 16.4183 14 12 14Z" fill="white"/>
                  </svg>
                </div>
              </div>
              <h3 className="feature-title">Expert Legal Professionals</h3>
              <p className="feature-description">Access verified lawyers with specialized expertise across multiple practice areas and jurisdictions.</p>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon-wrapper">
                <div className="feature-icon">
                  <svg width="40" height="40" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M19 3H5C3.9 3 3 3.9 3 5V19C3 20.1 3.9 21 5 21H19C20.1 21 21 20.1 21 19V5C21 3.9 20.1 3 19 3ZM19 19H5V8H19V19ZM7 10H9V12H7V10ZM11 10H13V12H11V10ZM15 10H17V12H15V10Z" fill="white"/>
                  </svg>
                </div>
              </div>
              <h3 className="feature-title">Seamless Online Booking</h3>
              <p className="feature-description">Schedule consultations instantly with our intelligent booking system available 24/7.</p>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon-wrapper">
                <div className="feature-icon">
                  <svg width="40" height="40" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 2C13.1046 2 14 2.89543 14 4V6C17.3137 6 20 8.68629 20 12V18C20 19.1046 19.1046 20 18 20H6C4.89543 20 4 19.1046 4 18V12C4 8.68629 6.68629 6 10 6V4C10 2.89543 10.8954 2 12 2Z" fill="white"/>
                  </svg>
                </div>
              </div>
              <h3 className="feature-title">Secure & Confidential</h3>
              <p className="feature-description">Enterprise-grade security with encrypted communications and comprehensive appointment management.</p>
            </div>
          </div>
        </div>
      </section>

      <Footer />

      <style jsx>{`
        .homepage {
          min-height: 100vh;
          background: #edfffe;
background: linear-gradient(106deg,rgba(237, 255, 254, 1) 0%, rgba(153, 207, 255, 1) 50%, rgba(255, 255, 255, 1) 100%);
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          overflow-x: hidden;
        }

        .hero-section {
          background: transparent;
          color: white;
          position: relative;
          overflow: hidden;
        }

        .hero-section::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.05'%3E%3Ccircle cx='30' cy='30' r='1'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E") repeat;
        }

        .features-section {
          padding: 120px 20px;
          background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
          position: relative;
        }

        .features-section::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 1px;
          background: linear-gradient(90deg, transparent 0%, #e2e8f0 50%, transparent 100%);
        }

        .features-container {
          max-width: 1200px;
          margin: 0 auto;
          text-align: center;
        }

        .section-header {
          margin-bottom: 80px;
        }

        .features-title {
          font-size: 3rem;
          font-weight: 800;
          color: #1e293b;
          margin-bottom: 24px;
          line-height: 1.1;
          letter-spacing: -0.025em;
        }

        .features-subtitle {
          font-size: 1.25rem;
          color: #64748b;
          margin-bottom: 32px;
          line-height: 1.6;
          max-width: 600px;
          margin-left: auto;
          margin-right: auto;
          font-weight: 400;
        }

        .title-underline {
          width: 80px;
          height: 4px;
          background: linear-gradient(90deg, #3b82f6, #60a5fa);
          margin: 0 auto;
          border-radius: 2px;
        }

        .features-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
          gap: 40px;
          margin-top: 80px;
        }

        .feature-card {
          background: white;
          border-radius: 24px;
          padding: 48px 32px;
          text-align: center;
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          border: 1px solid #f1f5f9;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.12), 0 1px 2px rgba(0, 0, 0, 0.24);
          position: relative;
          overflow: hidden;
        }

        .feature-card::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 4px;
          background: linear-gradient(90deg, #3b82f6, #60a5fa);
          transform: scaleX(0);
          transition: transform 0.4s ease;
        }

        .feature-card:hover {
          transform: translateY(-12px);
          box-shadow: 0 25px 50px rgba(59, 130, 246, 0.15);
          border-color: #e2e8f0;
        }

        .feature-card:hover::before {
          transform: scaleX(1);
        }

        .feature-icon-wrapper {
          margin-bottom: 32px;
        }

        .feature-icon {
          width: 80px;
          height: 80px;
          background: linear-gradient(135deg, #3b82f6, #60a5fa);
          border-radius: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto;
          box-shadow: 0 8px 32px rgba(59, 130, 246, 0.2);
          transition: all 0.4s ease;
        }

        .feature-card:hover .feature-icon {
          transform: scale(1.1);
          box-shadow: 0 12px 40px rgba(59, 130, 246, 0.3);
        }

        .feature-title {
          font-size: 1.5rem;
          font-weight: 700;
          color: #0A2A43;
          margin-bottom: 20px;
          line-height: 1.3;
          letter-spacing: -0.025em;
        }

        .feature-description {
          font-size: 1.1rem;
          color: #64748b;
          line-height: 1.7;
          margin: 0;
          font-weight: 400;
        }

        .hero-content {
          max-width: 1200px;
          margin: 0 auto;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 40px 0 20px 0;
          position: relative;
          z-index: 1;
        }

        .hero-text {
          flex: 1;
          max-width: 600px;
        }

        .hero-title {
          font-size: 3.5rem;
          font-weight: 900;
          color: #FFFFFF;
          text-shadow: 0px 0px 8px rgba(0, 0, 0, 0.8);
          margin-bottom: 24px;
          line-height: 1.1;
          letter-spacing: -0.025em;
          text-shadow: 2px 0 2px 4px rgba(0, 0, 0, 0.1);
        }

        .hero-subtitle {
          font-size: 1.25rem;
          color: #475569;
          line-height: 1.6;
          margin-bottom: 0;
          font-weight: 400;
        }

        .hero-illustration {
          margin-left: 40px;
          opacity: 1;
          filter: drop-shadow(0 8px 25px rgba(0, 0, 0, 0.15));
          max-width: 450px;
          flex-shrink: 0;
        }

        .hero-image {
          width: 100%;
          height: auto;
          max-width: 450px;
          max-height: 450px;    
          border-radius: 20px;
          object-fit: cover;
          border: 3px solid rgba(255, 255, 255, 0.3);
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15), 0 8px 24px rgba(0, 0, 0, 0.1);
          transform: perspective(1000px) rotateY(-5deg);
          transition: all 0.3s ease;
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
          max-width: 1400px;
          margin: -40px auto 40px;
          background: rgba(255, 255, 255, 0.95);
          border-radius: 24px;
          padding: 60px 50px;
          box-shadow: 0 25px 50px rgba(0, 0, 0, 0.1), 0 8px 16px rgba(0, 0, 0, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.2);
          backdrop-filter: blur(20px);
          position: relative;
          z-index: 2;
        }

        .search-container {
          width: 100%;
        }

        .search-row {
          display: flex;
          gap: 25px;
          align-items: center;
        }

        .search-field {
          flex: 1;
          min-width: 200px;
        }

        .search-input, .search-select {
          width: 100%;
          padding: 22px 28px;
          border: 2px solid #f1f5f9;
          border-radius: 12px;
          font-size: 18px;
          background: white;
          color: #1e293b;
          outline: none;
          transition: all 0.3s ease;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
        }

        .search-input:focus, .search-select:focus {
          border-color: #3b82f6;
          box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.1), 0 2px 8px rgba(0, 0, 0, 0.1);
          transform: translateY(-1px);
        }

        .search-input::placeholder {
          color: #a0aec0;
        }

        .location-field {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 22px 28px;
          border: 2px solid #f1f5f9;
          border-radius: 12px;
          background: white;
          font-size: 18px;
        }

        .location-select {
          border: none;
          padding: 0;
          background: transparent;
          flex: 1;
        }

        .search-button {
          border: none;
          padding: 22px 40px;
          border-radius: 12px;
          font-size: 18px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          min-width: 120px;
          box-shadow: 0 4px 16px rgba(59, 130, 246, 0.3), 0 2px 4px rgba(0, 0, 0, 0.1);
          letter-spacing: 0.5px;
        }

        .search-button:hover {
          background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%);
          transform: translateY(-2px);
          box-shadow: 0 8px 24px rgba(59, 130, 246, 0.4), 0 4px 8px rgba(0, 0, 0, 0.15);
        }

        .clear-button {
          background: #6b7280;
          color: white;
          border: none;
          padding: 22px 30px;
          border-radius: 12px;
          font-size: 16px;
          cursor: pointer;
          transition: background 0.3s ease;
          min-width: 100px;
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
            padding: 30px 0 15px 0;
          }

          .hero-illustration {
            margin-left: 0;
            margin-top: 20px;
            max-width: 280px;
          }

          .hero-image {
            max-width: 100%;
            border-radius: 12px;
          }

          .hero-title {
            font-size: 2.5rem;
            margin-bottom: 16px;
          }

          .hero-subtitle {
            font-size: 1.1rem;
          }

          .features-section {
            padding: 80px 20px;
          }

          .features-title {
            font-size: 2.25rem;
          }

          .features-subtitle {
            font-size: 1.1rem;
            margin-bottom: 40px;
          }

          .features-grid {
            grid-template-columns: 1fr;
            gap: 30px;
            margin-top: 60px;
          }

          .feature-card {
            padding: 40px 24px;
          }

          .feature-icon {
            width: 64px;
            height: 64px;
          }

          .feature-title {
            font-size: 1.25rem;
          }

          .search-form {
            margin: -20px 20px 30px;
            padding: 40px 30px;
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
