import React, { useState, useEffect } from 'react';
import { caseAPI, rendezVousAPI } from '../services/api';
import { useNavigate } from 'react-router-dom';

export default function CaseCreate(){
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [clientId, setClientId] = useState('');
  const [appointmentId, setAppointmentId] = useState('');
  const [files, setFiles] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const navigate = useNavigate();

  useEffect(()=>{
    // fetch lawyer appointments (server should return only for this lawyer)
    rendezVousAPI.getLawyerRendezVous().then(res => setAppointments(res.data)).catch(err=>console.error(err));
  },[])

  const uniqueAppointmentsByClient = () => {
    const map = new Map();
    (appointments || []).forEach(a => {
      const cid = a.clientId?._id || a.clientId || (a.clientInfo?._id) || (a.clientNom) || null;
      const key = cid ? String(cid) : JSON.stringify(a.clientId || a.clientInfo || a);
      const ts = a.date ? new Date(a.date).getTime() : 0;
      const existing = map.get(key);
      if (!existing || (existing._ts || 0) < ts) {
        map.set(key, { ...a, _ts: ts });
      }
    });
    return Array.from(map.values());
  };

  const isAppointmentSelectable = (a) => {
      if (!a || !a.date) return true;
      try { return new Date(a.date).getTime() > Date.now(); } catch(e){ return true; }
    };

  const onDragOver = (e) => { e.preventDefault(); e.stopPropagation(); };
  const onDrop = (e) => { e.preventDefault(); e.stopPropagation(); const dt = e.dataTransfer?.files; if(dt && dt.length) setFiles(Array.from(dt)); };

  const onSubmit = async (e) =>{
    e.preventDefault();
    const fd = new FormData();
    fd.append('title', title);
    fd.append('description', description);
    fd.append('clientId', clientId);
    fd.append('appointmentId', appointmentId);
    for (let i=0;i<files.length;i++) fd.append('files', files[i]);

    try{
      await caseAPI.createCase(fd);
      navigate('/cases');
    }catch(err){
      console.error(err);
      alert('Error creating case');
    }
  }

  return (
    <div className="page container">
      <h2>Create Case</h2>
      <form onSubmit={onSubmit} style={{maxWidth:640}}>
        <div>
          <label>Title</label>
          <input value={title} onChange={e=>setTitle(e.target.value)} required />
        </div>
        <div>
          <label>Description</label>
          <textarea value={description} onChange={e=>setDescription(e.target.value)} required />
        </div>
        <div>
          <label>Appointment (select client)</label>
          <select className="appointment-select" value={appointmentId} onChange={e=>{
            const id = e.target.value; const ap = appointments.find(a=>a._id===id);
            if (!isAppointmentSelectable(ap)) { alert('This appointment is unavailable'); return; }
            setAppointmentId(id); if(ap) setClientId(ap.clientId);
          }} required>
            <option value="">-- choose --</option>
              {uniqueAppointmentsByClient().map(a => (
                <option key={a._id} value={a._id} disabled={!isAppointmentSelectable(a)}>
                  {a.clientId && a.clientId.fullName ? a.clientId.fullName : a.clientId}{!isAppointmentSelectable(a) ? ' (Unavailable)' : ''}
                </option>
              ))}
          </select>
        </div>
        <div>
          <label>Files</label>
          <div onDragOver={onDragOver} onDrop={onDrop} style={{border:'2px dashed #e5e7eb', padding:12, borderRadius:8, background:'#fafafa'}}>
            <input type="file" multiple onChange={e=>setFiles(Array.from(e.target.files))} />
            <p style={{margin:6, color:'#6b7280'}}>Drag & drop files here, or click to select</p>
            {files && files.length>0 && (
              <ul style={{margin:0}}>
                {files.map((f,i)=>(<li key={i}>{f.name}</li>))}
              </ul>
            )}
          </div>
        </div>
        <div style={{marginTop:12}}>
          <button className="btn" type="submit">Create</button>
        </div>
      </form>
    </div>
  )
}
