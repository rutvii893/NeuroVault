import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload as UploadIcon, Folder, File, Trash2, X, Plus, Terminal, Database, Activity } from 'lucide-react';

const Upload = ({ onUploadSuccess }) => {
  const [file, setFile] = useState(null);
  const [folders, setFolders] = useState(['General']);
  const [vaultFiles, setVaultFiles] = useState([]);
  const [selectedFolder, setSelectedFolder] = useState('General');
  const [newFolderName, setNewFolderName] = useState('');
  const [isNewFolder, setIsNewFolder] = useState(false);
  const [status, setStatus] = useState('idle');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchVaultData = async () => {
    try {
      const catRes = await fetch('http://127.0.0.1:8001/categories');
      const catData = await catRes.json();
      const filtered = catData.folders.filter(f => f !== 'All');
      setFolders(filtered.length > 0 ? filtered : ['General']);

      const fileRes = await fetch('http://127.0.0.1:8001/files');
      const fileData = await fileRes.json();
      setVaultFiles(fileData.files);
    } catch (err) {
      console.error("Failed to fetch vault data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVaultData();
  }, []);

  const handleUpload = async () => {
    if (!file) return;
    setStatus('uploading');
    
    const finalCategory = isNewFolder ? (newFolderName || 'General') : selectedFolder;
    const formData = new FormData();
    formData.append('file', file);
    formData.append('category', finalCategory);

    try {
      const response = await fetch('http://127.0.0.1:8001/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await response.json();
      if (response.ok) {
        setStatus('success');
        setMessage(`KNOWLEDGE INTEGRATED: ${file.name}`);
        setFile(null);
        await fetchVaultData();
        setTimeout(() => {
          setStatus('idle');
          setMessage('');
        }, 3000);
      } else {
        throw new Error(data.detail || 'Sync failed');
      }
    } catch (err) {
      setStatus('error');
      setMessage(err.message === 'Failed to fetch' ? 'OFFLINE: Node-link error' : err.message);
    }
  };

  const handleDeleteFile = async (filePath) => {
    if (!window.confirm("Disconnect this knowledge node from the neural network?")) return;
    
    try {
      const res = await fetch(`http://127.0.0.1:8001/delete_file?path=${encodeURIComponent(filePath)}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        await fetchVaultData();
      }
    } catch (err) {
      console.error("Deletion failed:", err);
    }
  };

  const handleDeleteFolder = async (category) => {
    if (!window.confirm(`WIPE ALL DATA in '${category}'? This cannot be undone.`)) return;
    
    try {
      const res = await fetch(`http://127.0.0.1:8001/delete_category?category=${encodeURIComponent(category)}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        await fetchVaultData();
        if (selectedFolder === category) setSelectedFolder('General');
      }
    } catch (err) {
      console.error("Folder deletion failed:", err);
    }
  };

  return (
    <div className="vault-container" style={{ 
      display: 'grid', 
      gridTemplateColumns: '1fr 1.5fr',
      gap: '2rem',
      minHeight: 'calc(100vh - 160px)',
      padding: '1rem'
    }}>
      {/* Upload Section */}
      <div className="glass" style={{ padding: '2.5rem', borderRadius: '24px', alignSelf: 'start', position: 'sticky', top: '2rem' }}>
        <div style={{ marginBottom: '2rem' }}>
          <h2 className="hero-text" style={{ fontSize: '1.8rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Database size={24} /> Knowledge Intake
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.5rem' }}>Inject new data streams into the vault.</p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <label style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: '1px' }}>Stream Directory</label>
              <button 
                onClick={() => setIsNewFolder(!isNewFolder)}
                style={{ background: 'none', border: 'none', color: 'var(--accent-primary)', fontSize: '0.7rem', cursor: 'pointer' }}
              >
                {isNewFolder ? "[ USE EXISTING ]" : "[ CREATE NEW ]"}
              </button>
            </div>
            {isNewFolder ? (
              <input 
                type="text"
                className="input-field"
                placeholder="Folder Name..."
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                style={{ width: '100%' }}
              />
            ) : (
              <select 
                className="input-field"
                value={selectedFolder}
                onChange={(e) => setSelectedFolder(e.target.value)}
                style={{ width: '100%', cursor: 'pointer' }}
              >
                {folders.map(f => <option key={f} value={f} style={{ background: '#0a0a0f' }}>{f}</option>)}
              </select>
            )}
          </div>

          <div 
            style={{ 
              border: '1px dashed var(--border-glass)', 
              borderRadius: '16px', 
              padding: '2rem', 
              textAlign: 'center',
              cursor: 'pointer',
              background: file ? 'rgba(0, 242, 255, 0.03)' : 'transparent',
              transition: 'var(--transition-smooth)'
            }}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); setFile(e.dataTransfer.files[0]); }}
            onClick={() => document.getElementById('file-input').click()}
          >
            <input type="file" id="file-input" style={{ display: 'none' }} onChange={(e) => setFile(e.target.files[0])} />
            <UploadIcon size={32} style={{ color: file ? 'var(--accent-primary)' : 'var(--text-secondary)', marginBottom: '1rem' }} />
            <div style={{ fontSize: '0.9rem', color: file ? 'white' : 'var(--text-secondary)' }}>
              {file ? file.name : "Drop document or click to browse"}
            </div>
          </div>

          <button 
            className="btn-primary" 
            onClick={handleUpload}
            disabled={!file || status === 'uploading' || (isNewFolder && !newFolderName)}
          >
            {status === 'uploading' ? (
              <> <Activity size={18} className="spin" /> SYNCHRONIZING...</>
            ) : (
              <> <Folder size={18} /> INTEGRATE NODE </>
            )}
          </button>

          <AnimatePresence>
            {message && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                style={{ 
                  fontSize: '0.75rem', 
                  color: status === 'error' ? '#ff4d4d' : 'var(--accent-primary)',
                  fontFamily: 'JetBrains Mono',
                  textAlign: 'center'
                }}
              >
                {message}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Management Section */}
      <div className="glass" style={{ padding: '2.5rem', borderRadius: '24px', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        <div style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2 className="hero-text" style={{ fontSize: '1.8rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <Terminal size={24} /> Vault Analysis
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.5rem' }}>Active nodes within the neural network.</p>
          </div>
          <div className="glass" style={{ padding: '0.5rem 1rem', borderRadius: '12px', fontSize: '0.8rem', color: 'var(--accent-primary)' }}>
            {vaultFiles.length} NODES ACTIVE
          </div>
        </div>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
            <Activity className="spin" />
          </div>
        ) : (
          <div style={{ overflowY: 'auto', flex: 1, paddingRight: '0.5rem' }}>
            {folders.map(folder => {
              const filesInFolder = vaultFiles.filter(f => f.category === folder);
              if (filesInFolder.length === 0 && folder === 'General') return null;
              
              return (
                <div key={folder} style={{ marginBottom: '2rem' }}>
                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center',
                    padding: '0.5rem 0',
                    borderBottom: '1px solid var(--border-glass)',
                    marginBottom: '1rem'
                  }}>
                    <h3 style={{ fontSize: '0.9rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Folder size={16} style={{ color: 'var(--accent-secondary)' }} /> {folder}
                    </h3>
                    {folder !== 'General' && (
                      <button className="delete-btn" onClick={() => handleDeleteFolder(folder)} title="Delete Folder">
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {filesInFolder.map((f, idx) => (
                      <motion.div 
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        key={f.path} 
                        className="file-card"
                        style={{ border: '1px solid var(--border-glass)' }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                          <div style={{ padding: '8px', borderRadius: '8px', background: 'rgba(255,255,255,0.03)' }}>
                            <File size={18} style={{ color: 'var(--accent-primary)' }} />
                          </div>
                          <div>
                            <div style={{ fontSize: '0.9rem', fontWeight: '500' }}>{f.name}</div>
                            <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>{(f.size / 1024).toFixed(1)} KB</div>
                          </div>
                        </div>
                        <button className="delete-btn" onClick={() => handleDeleteFile(f.path)} title="Wipe Node">
                          <Trash2 size={16} />
                        </button>
                      </motion.div>
                    ))}
                    {filesInFolder.length === 0 && (
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontStyle: 'italic', padding: '1rem', textAlign: 'center' }}>
                        No nodes linked to this directory.
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
      
      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .spin { animation: spin 2s linear infinite; }
      `}</style>
    </div>
  );
};

export default Upload;
