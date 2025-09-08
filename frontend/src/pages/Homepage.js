import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const Homepage = () => {
  const [selectedSpecialty, setSelectedSpecialty] = useState('');
  const [specialties, setSpecialties] = useState(['All Specialties']);
  const [loadingSpecialties, setLoadingSpecialties] = useState(true);
  const [name, setName] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [cities, setCities] = useState(['All Cities']);
  const [loadingCities, setLoadingCities] = useState(true);
  const navigate = useNavigate();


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

  // Populate specialties (hardcoded list to avoid extra API dependency)
  useEffect(() => {
    const fetchSpecialties = async () => {
      setLoadingSpecialties(true);
      const list = [
        'All Specialties',
        'Family Law',
        'Criminal Law',
        'Business & Corporate Law',
        'Employment Law',
        'Immigration Law',
        'Property & Real Estate',
        'Contract Law',
        'Personal Injury',
        'Administrative Law',
        'Intellectual Property',
        'Tax Law'
      ];

      setTimeout(() => {
        setSpecialties(list);
        setLoadingSpecialties(false);
      }, 200);
    };

    fetchSpecialties();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();

    // Build search parameters: specialty + city
    const params = new URLSearchParams();
    if (name) params.set('name', name);
    if (selectedSpecialty) params.set('specialty', selectedSpecialty);
    if (selectedCity && selectedCity !== 'All Cities') params.set('city', selectedCity);

    // Navigate to lawyer listing page
    navigate(`/lawyers?${params.toString()}`);
  };

  // Filters cleared on new design via form reset when needed

  return (
    <div className="homepage">
      <Navbar />

      <header className="new-hero">
        <div className="hero-inner">
          <div className="hero-left">
            <h1>Legal help, when you need it.</h1>
            <p className="lead">Find verified lawyers, book consultations online, and manage appointments — all in one place.</p>

            <form className="compact-search" onSubmit={handleSearch}>
              <input
                type="text"
                placeholder="Lawyer name (optional)"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="compact-input"
                aria-label="lawyer-name"
              />

              <select
                value={selectedSpecialty}
                onChange={(e) => setSelectedSpecialty(e.target.value)}
                className="compact-select"
                aria-label="specialty"
              >
                <option value="">All Specialties</option>
                {!loadingSpecialties && specialties.slice(1).map(s => <option key={s} value={s}>{s}</option>)}
              </select>
              <select value={selectedCity} onChange={(e) => setSelectedCity(e.target.value)} className="compact-select" aria-label="city">
                <option value="">All Cities</option>
                {!loadingCities && cities.slice(1).map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <button className="primary-cta" type="submit">Search</button>
            </form>

            <div className="hero-actions">
              <button className="ghost">How it works</button>
              <button className="ghost">For Lawyers</button>
            </div>
          </div>

          <div className="hero-right">
            <img src="/law.png" alt="Lawyers" />
          </div>
        </div>
      </header>

      <section className="highlights">
        <div className="grid">
          <div className="card">
            <h3>Verified Professionals</h3>
            <p>All lawyers are reviewed and verified before listing.</p>
          </div>
          <div className="card">
            <h3>Instant Booking</h3>
            <p>Pick a slot and confirm — it's quick and secure.</p>
          </div>
          <div className="card">
            <h3>Secure Communication</h3>
            <p>Encrypted messages and secure video consultations.</p>
          </div>
        </div>
      </section>

      <section className="stats-testimonial">
        <div className="stats">
          <div className="stat"><strong>1,200+</strong><span>Lawyers</span></div>
          <div className="stat"><strong>25k+</strong><span>Appointments</span></div>
          <div className="stat"><strong>98%</strong><span>Satisfaction</span></div>
        </div>

        <div className="testimonial">
          <blockquote>"Juridika helped me find the right lawyer in under 10 minutes. Booking was seamless."</blockquote>
          <cite>— Samira, Tunis</cite>
        </div>
      </section>

      <Footer />

  <style>{`
        :root{ --bg:#f7fafc; --navy:#0f1724; --accent:#0ea5e9; --card:#ffffff }
        .new-hero{ background: linear-gradient(180deg, #0b1220 0%, #0f1724 60%); color: white; padding:64px 20px; }
        .hero-inner{ max-width:1200px; margin:0 auto; display:flex; gap:32px; align-items:center; }
        .hero-left{ flex:1 }
        .hero-left h1{ font-size:2.6rem; margin:0 0 12px; font-weight:800 }
        .lead{ color:rgba(255,255,255,0.85); margin:0 0 20px }
        .compact-search{ display:flex; gap:10px; align-items:center; margin-bottom:14px }
        .compact-input{ flex:1; padding:12px 14px; border-radius:10px; border:none }
        .compact-select{ width:180px; padding:12px 14px; border-radius:10px; border:none }
        .primary-cta{ background:var(--accent); color:#06202b; padding:12px 18px; border-radius:10px; border:none; font-weight:700 }
        .hero-actions{ display:flex; gap:10px }
        .ghost{ background:transparent; border:1px solid rgba(255,255,255,0.14); color:rgba(255,255,255,0.9); padding:8px 12px; border-radius:8px }
        .hero-right img{ max-width:420px; border-radius:12px; box-shadow:0 24px 60px rgba(2,6,23,0.6) }

        .highlights{ padding:48px 20px; background:var(--bg) }
        .grid{ max-width:1100px; margin:0 auto; display:grid; grid-template-columns:repeat(auto-fit,minmax(220px,1fr)); gap:18px }
        .card{ background:var(--card); padding:20px; border-radius:12px; box-shadow:0 6px 24px rgba(2,6,23,0.06); text-align:left }
        .card h3{ margin:0 0 8px }

        .stats-testimonial{ max-width:1100px; margin:36px auto; display:flex; gap:24px; align-items:center; padding:24px }
        .stats{ display:flex; gap:18px; flex:1 }
        .stat{ background:var(--card); padding:18px; border-radius:10px; text-align:center; min-width:120px }
        .stat strong{ display:block; font-size:1.4rem }
        .testimonial{ flex:2; background:linear-gradient(90deg,#fff,#f3f9ff); padding:20px; border-radius:12px }

        @media (max-width:800px){ .hero-inner{ flex-direction:column-reverse; text-align:center } .hero-right img{ max-width:300px } .compact-select{ display:none } .stats-testimonial{ flex-direction:column } }
  `}</style>
    </div>
  );
};

export default Homepage;
