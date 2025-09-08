import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { caseAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

export default function CaseDetails(){
  const { id } = useParams();
  const [c, setC] = useState(null);
  const [files, setFiles] = useState([]);
  const [state, setState] = useState('');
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

  const getFilename = (f) => {
    if (!f) return '';
    if (typeof f === 'string') {
      try {
        const parts = f.split('/');
        const last = parts[parts.length-1] || parts[parts.length-2] || f;
        return decodeURIComponent(last.split('?')[0]);
      } catch (e) {
        return f;
      }
    }
    if (f.name) return f.name;
    return String(f);
  };

  useEffect(()=>{
    caseAPI.getCase(id).then(res=>{ setC(res.data); setState(res.data.state); }).catch(err=>console.error(err));
  },[id]);

  const onDragOverFiles = (e) => { e.preventDefault(); e.stopPropagation(); };
  const onDropFiles = (e) => { e.preventDefault(); e.stopPropagation(); const dt = e.dataTransfer?.files; if(dt && dt.length) setFiles(Array.from(dt)); };

  const onUpdate = async (e) =>{
    e.preventDefault();
    const fd = new FormData();
    if(state) fd.append('state', state);
    for(let i=0;i<files.length;i++) fd.append('files', files[i]);
    try{
      const res = await caseAPI.updateCase(id, fd);
      setC(res.data);
      alert('Updated');
    }catch(err){ console.error(err); alert('Error'); }
  }

  if(!c) return <div>Loading...</div>

  return (
    <div className="page container">
      <h2>{c.title}</h2>
      <p>{c.description}</p>
      <p><strong>State:</strong> {c.state}</p>
      <p><strong>Lawyer:</strong> {c.lawyer?.fullName}</p>
      <p><strong>Client:</strong> {c.client?.fullName}</p>

      <div>
        <h3>Files</h3>
        {c.files && c.files.length===0 && <p>No files</p>}
            <ul>
                {c.files && c.files.map((f,i)=> (
                  <li key={i}><a href={f} target="_blank" rel="noreferrer">{getFilename(f)}</a></li>
                ))}
              </ul>
      </div>

  {isLawyer(user) ? (
        <form onSubmit={onUpdate} style={{marginTop:20}}>
          <label>State</label>
          <select value={state} onChange={e=>setState(e.target.value)}>
            <option>Open</option>
            <option>In Progress</option>
            <option>Closed</option>
          </select>
                <div>
            <label>Add files</label>
            <div onDragOver={onDragOverFiles} onDrop={onDropFiles} style={{border:'2px dashed #e5e7eb', padding:12, borderRadius:8, background:'#fafafa'}}>
              <input type="file" multiple onChange={e=>setFiles(Array.from(e.target.files))} />
              <p style={{margin:6, color:'#6b7280'}}>Drag & drop files here, or click to select</p>
              {files && files.length>0 && (<ul style={{margin:0}}>{files.map((f,i)=>(<li key={i}>{f.name}</li>))}</ul>)}
            </div>
          </div>
          <div style={{marginTop:12}}>
            <button className="btn" type="submit">Save</button>
          </div>
        </form>
      ) : (
        // Client: only allow adding files
        <form onSubmit={async (e)=>{
          e.preventDefault();
          try{
            const fd = new FormData();
            for(let i=0;i<files.length;i++) fd.append('files', files[i]);
            const res = await caseAPI.addFiles(id, fd);
            setC(res.data);
            setFiles([]);
            alert('Files uploaded');
          }catch(err){ console.error(err); alert('Error uploading files'); }
        }} style={{marginTop:20}}>
          <div>
            <label>Add files</label>
            <div onDragOver={onDragOverFiles} onDrop={onDropFiles} style={{border:'2px dashed #e5e7eb', padding:12, borderRadius:8, background:'#fafafa'}}>
              <input type="file" multiple onChange={e=>setFiles(Array.from(e.target.files))} />
              <p style={{margin:6, color:'#6b7280'}}>Drag & drop files here, or click to select</p>
              {files && files.length>0 && (<ul style={{margin:0}}>{files.map((f,i)=>(<li key={i}>{f.name}</li>))}</ul>)}
            </div>
          </div>
          <div style={{marginTop:12}}>
            <button className="btn" type="submit">Upload</button>
          </div>
        </form>
      )}
    </div>
  )
}
