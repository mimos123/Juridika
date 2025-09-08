import React, { useEffect, useState } from 'react';
import { caseAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { Link } from 'react-router-dom';

export default function CaseList() {
  const [cases, setCases] = useState([]);
  const { user } = useAuth();

  const isLawyer = (u) => {
    if (!u) return false;
    const candidates = [u.userType, u.role, u.type];
    for (const v of candidates) {
      if (!v) continue;
      const s = String(v).toLowerCase();
      if (s.includes('avocat') || s.includes('lawyer')) return true;
    }
    return false;
  };

  useEffect(() => {
    caseAPI.getCases().then(res => setCases(res.data)).catch(err => console.error(err));
  }, []);

  return (
    <div className="page container">
      <h2>Cases</h2>
      {isLawyer(user) && (
        <Link to="/cases/new" className="btn">Create case</Link>
      )}

      <div style={{marginTop:20}}>
        {cases.length === 0 && <p>No cases found</p>}
        {cases.map(c => (
          <div key={c._id} style={{border:'1px solid #eee', padding:12, marginBottom:12}}>
            <h3>{c.title}</h3>
            <p>{c.description.slice(0,200)}{c.description.length>200?'...':''}</p>
            <p><strong>State:</strong> {c.state}</p>
            <p><strong>Lawyer:</strong> {c.lawyer?.fullName}</p>
            <p><strong>Client:</strong> {c.client?.fullName}</p>
            <Link to={`/cases/${c._id}`}>Open</Link>
          </div>
        ))}
      </div>
    </div>
  )
}
