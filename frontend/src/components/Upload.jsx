import React, { useState, useEffect } from 'react';

const Upload = ({ onUploadSuccess }) => {
  const [file, setFile] = useState(null);
  const [folders, setFolders] = useState(['General']);
  const [selectedFolder, setSelectedFolder] = useState('General');
  const [newFolderName, setNewFolderName] = useState('');
  const [isNewFolder, setIsNewFolder] = useState(false);
  const [status, setStatus] = useState('idle');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const fetchFolders = async () => {
      try {
        const response = await fetch('http://127.0.0.1:8001/categories');
        const data = await response.json();
        const filtered = data.folders.filter(f => f !== 'All');
        setFolders(filtered.length > 0 ? filtered : ['General']);
      } catch (err) {
        console.error("Failed to fetch folders:", err);
      }
    };
    fetchFolders();
  }, []);

  const handleUpload = async () => {
    if (!file) return;
    setStatus('uploading');
    
    const finalCategory = isNewFolder ? newFolderName : selectedFolder;
    const formData = new FormData();
    formData.append('file', file);
    formData.append('category', finalCategory || 'General');

    try {
      const response = await fetch('http://127.0.0.1:8001/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await response.json();
      if (response.ok) {
        setStatus('success');
        setMessage(`SUCCESS: Knowledge Integrated`);
        setTimeout(() => {
          setStatus('idle');
          setMessage('');
          setFile(null);
          onUploadSuccess();
        }, 2000);
      } else {
        throw new Error(data.detail || 'Sync failed');
      }
    } catch (err) {
      setStatus('error');
      setMessage(err.message === 'Failed to fetch' ? 'OFFLINE: Node-link error' : err.message);
    }
  };

  return (
    <div className="centralized-view" style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center', 
      justifyContent: 'center',
      minHeight: 'calc(100vh - 120px)',
      padding: '2rem'
    }}>
      <div className="glass" style={{ 
        width: '100%', 
        maxWidth: '480px', 
        padding: '3.5rem', 
        borderRadius: '32px',
        display: 'flex',
        flexDirection: 'column',
        gap: '2.5rem',
        textAlign: 'center'
      }}>
        {/* Centralized Header Section */}
        <div className="header-section">
          <h1 className="hero-text" style={{ fontSize: '2.2rem', marginBottom: '0.75rem' }}>Knowledge Entry</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', letterSpacing: '0.3px', lineHeight: '1.5' }}>
            Integrate documents into the neural network through local indexing.
          </p>
        </div>
        
        {/* Directory Selection */}
        <div style={{ textAlign: 'left' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px' }}>Directory</label>
            <button 
              onClick={() => setIsNewFolder(!isNewFolder)}
              style={{ background: 'none', border: 'none', color: 'var(--accent-color)', fontSize: '0.7rem', cursor: 'pointer', textDecoration: 'underline' }}
            >
              {isNewFolder ? "Use Existing" : "Create New"}
            </button>
          </div>
          
          {isNewFolder ? (
            <input 
              type="text" 
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              placeholder="Folder Name..."
              style={{
                width: '100%', padding: '1rem', borderRadius: '12px', background: 'rgba(255,255,255,0.02)',
                border: '1px solid var(--accent-color)', color: 'white', outline: 'none'
              }}
            />
          ) : (
            <select 
              value={selectedFolder}
              onChange={(e) => setSelectedFolder(e.target.value)}
              style={{
                width: '100%', padding: '1rem', borderRadius: '12px', background: 'rgba(255,255,255,0.02)',
                border: '1px solid rgba(255,255,255,0.1)', color: 'white', outline: 'none', cursor: 'pointer'
              }}
            >
              {folders.map(f => <option key={f} value={f} style={{ background: '#0a0a0f' }}>{f}</option>)}
            </select>
          )}
        </div>

        {/* File Slot */}
        <div className="file-slot">
          <input 
            type="file" 
            onChange={(e) => setFile(e.target.files[0])}
            style={{ display: 'none' }}
            id="file-upload"
          />
          <label 
            htmlFor="file-upload" 
            style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '2.5rem 1rem',
              border: '1px dashed rgba(255,255,255,0.15)', borderRadius: '16px', cursor: 'pointer',
              background: 'rgba(255,255,255,0.01)', transition: '0.2s'
            }}
          >
            {file ? (
              <div style={{ color: 'var(--accent-color)', fontWeight: 'bold' }}>{file.name}</div>
            ) : (
              <div style={{ opacity: 0.5, fontSize: '0.9rem' }}>Select Knowledge Asset</div>
            )}
          </label>
        </div>

        {/* Sync Action */}
        <button 
          className="btn-primary"
          onClick={handleUpload}
          disabled={!file || status === 'uploading' || (isNewFolder && !newFolderName)}
          style={{ width: '100%', padding: '1.2rem' }}
        >
          {status === 'uploading' ? 'Indexing...' : 'Integrate Asset'}
        </button>

        {message && (
          <div style={{ 
            fontSize: '0.8rem', color: status === 'error' ? '#ff4d4d' : 'var(--accent-color)',
            textTransform: 'uppercase', letterSpacing: '1px'
          }}>
            {message}
          </div>
        )}
      </div>
    </div>
  );
};

export default Upload;
