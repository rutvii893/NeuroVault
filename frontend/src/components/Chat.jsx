import React, { useState, useRef, useEffect } from 'react';

const Chat = () => {
  const [query, setQuery] = useState('');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [folders, setFolders] = useState(['All']);
  const [activeFolder, setActiveFolder] = useState('All');
  const [mode, setMode] = useState('strict'); // 'strict' or 'elaborate'
  const scrollRef = useRef(null);

  useEffect(() => {
    const fetchFolders = async () => {
      try {
        const response = await fetch('http://127.0.0.1:8001/categories');
        const data = await response.json();
        setFolders(['All', ...data.folders]);
      } catch (err) {
        console.error("Failed to fetch folders:", err);
      }
    };
    fetchFolders();
  }, [messages]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!query.trim()) return;

    const userMsg = { 
      role: 'user', 
      content: query, 
      folder: activeFolder,
      mode: mode 
    };
    setMessages(prev => [...prev, userMsg]);
    setQuery('');
    setLoading(true);

    try {
      const response = await fetch('http://127.0.0.1:8001/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          question: query,
          category: activeFolder,
          mode: mode
        }),
      });

      if (!response.ok) throw new Error('Neural search failed');
      
      const data = await response.json();
      setMessages(prev => [...prev, { 
        role: 'ai', 
        content: data.answer, 
        sources: data.sources,
        mode: mode
      }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'ai', content: "Error: " + err.message }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="chat-container glass" style={{
      maxWidth: '900px',
      margin: '2rem auto',
      height: '650px',
      display: 'flex',
      flexDirection: 'column',
      padding: '1.5rem',
      borderRadius: '24px'
    }}>
      {/* Search Scoping Context */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        marginBottom: '1.5rem', 
        padding: '0 0.5rem',
        borderBottom: '1px solid rgba(255,255,255,0.05)',
        paddingBottom: '1rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <span style={{ fontSize: '0.85rem', opacity: 0.6 }}>Knowledge Directory:</span>
          <select 
            value={activeFolder} 
            onChange={(e) => setActiveFolder(e.target.value)}
            style={{
              background: 'rgba(0, 242, 255, 0.05)',
              border: '1px solid rgba(0, 242, 255, 0.2)',
              color: 'var(--accent-color)',
              padding: '0.4rem 0.75rem',
              borderRadius: '8px',
              outline: 'none',
              cursor: 'pointer',
              fontSize: '0.9rem'
            }}
          >
            {folders.map(f => <option key={f} value={f} style={{ background: '#0a0a0f', color: 'white' }}>{f}</option>)}
          </select>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <span style={{ fontSize: '0.85rem', opacity: 0.6 }}>Intelligence Mode:</span>
          <div style={{ 
            display: 'flex', 
            background: 'rgba(255,255,255,0.05)', 
            padding: '2px', 
            borderRadius: '10px',
            border: '1px solid rgba(255,255,255,0.1)'
          }}>
            <button 
              onClick={() => setMode('strict')}
              style={{
                padding: '0.4rem 0.8rem',
                borderRadius: '8px',
                border: 'none',
                background: mode === 'strict' ? 'var(--accent-color)' : 'transparent',
                color: mode === 'strict' ? '#000' : '#fff',
                fontSize: '0.8rem',
                fontWeight: mode === 'strict' ? 'bold' : 'normal',
                cursor: 'pointer',
                transition: '0.2s'
              }}
            >
              Strict Sync
            </button>
            <button 
              onClick={() => setMode('elaborate')}
              style={{
                padding: '0.4rem 0.8rem',
                borderRadius: '8px',
                border: 'none',
                background: mode === 'elaborate' ? '#8b5cf6' : 'transparent',
                color: mode === 'elaborate' ? '#fff' : '#fff',
                fontSize: '0.8rem',
                fontWeight: mode === 'elaborate' ? 'bold' : 'normal',
                cursor: 'pointer',
                transition: '0.2s'
              }}
            >
              Deep Insight
            </button>
          </div>
        </div>
      </div>

      <div className="messages" style={{ flex: 1, overflowY: 'auto', padding: '1rem' }}>
        {messages.length === 0 && (
          <div style={{ textAlign: 'center', opacity: 0.4, marginTop: '5rem' }}>
            <p style={{ fontSize: '1.1rem', letterSpacing: '1px' }}>SYSTEM READY</p>
            <p style={{ fontSize: '0.85rem' }}>Select directory and initiate query.</p>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`msg ${m.role}`} style={{
            background: m.role === 'user' ? 'rgba(0, 242, 255, 0.03)' : (m.mode === 'elaborate' ? 'rgba(139, 92, 246, 0.02)' : 'rgba(255,255,255,0.02)'),
            padding: '1.25rem',
            borderRadius: '16px',
            marginBottom: '1.5rem',
            textAlign: 'left',
            animation: 'fadeIn 0.3s ease',
            border: m.role === 'user' ? '1px solid rgba(0, 242, 255, 0.1)' : (m.mode === 'elaborate' ? '1px solid rgba(139, 92, 246, 0.1)' : '1px solid rgba(255,255,255,0.05)')
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <strong style={{ color: m.role === 'user' ? 'var(--accent-color)' : (m.mode === 'elaborate' ? '#8b5cf6' : '#fff'), fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  {m.role === 'user' ? 'User' : (m.mode === 'elaborate' ? 'Deep Insight' : 'Vault Sync')}:
                </strong>
                {m.role === 'ai' && (
                   <span style={{ fontSize: '0.6rem', opacity: 0.3, background: 'rgba(255,255,255,0.1)', padding: '2px 6px', borderRadius: '4px', textTransform: 'uppercase' }}>
                     {m.mode === 'elaborate' ? 'Generative' : 'Retrieval'}
                   </span>
                )}
              </div>
              {m.role === 'user' && (
                <span style={{ fontSize: '0.7rem', opacity: 0.3 }}>{m.folder} | {m.mode}</span>
              )}
            </div>
            <p style={{ lineHeight: '1.7', fontSize: '0.95rem', whiteSpace: 'pre-wrap', color: 'rgba(255,255,255,0.9)' }}>{m.content}</p>
            {m.sources && m.sources.length > 0 && (
              <div className="sources" style={{ fontSize: '0.75rem', opacity: 0.4, marginTop: '1.25rem', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '0.75rem' }}>
                Source Index: {m.sources.map(s => s.split(/[\\/]/).pop()).join(', ')}
              </div>
            )}
          </div>
        ))}
        {loading && <div className="loading" style={{ color: mode === 'elaborate' ? '#8b5cf6' : 'var(--accent-color)', opacity: 0.6, fontSize: '0.85rem', letterSpacing: '1px' }}>
          {mode === 'elaborate' ? 'INITIATING DEEP ANALYSIS...' : 'RETRIEVING VAULT FRAGMENTS...'}
        </div>}
        <div ref={scrollRef} />
      </div>

      <div className="input-area" style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
        <input 
          type="text" 
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSend()}
          placeholder={`Speak to the ${activeFolder === 'All' ? 'Knowledge Base' : activeFolder + ' directory'}...`}
          style={{
            flex: 1,
            background: 'rgba(255,255,255,0.02)',
            border: '1px solid rgba(255,255,255,0.08)',
            padding: '1.1rem',
            borderRadius: '16px',
            color: 'white',
            outline: 'none',
            fontSize: '0.95rem'
          }}
        />
        <button onClick={handleSend} className="btn-primary" style={{ border: `1px solid ${mode === 'elaborate' ? '#8b5cf6' : 'var(--accent-color)'}`, borderRadius: '16px', padding: '0 2.5rem' }}>
          Query
        </button>
      </div>

      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  );
};

export default Chat;
