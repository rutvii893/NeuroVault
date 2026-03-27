import React from 'react';

const Navbar = ({ activeTab, setActiveTab }) => {
  return (
    <nav className="glass" style={{ margin: '1rem 2rem', padding: '0.5rem 1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderRadius: '16px' }}>
      <div className="logo" style={{ fontSize: '1.5rem', fontWeight: '900', letterSpacing: '-1px', color: 'var(--accent-color)' }}>
        NEURO<span style={{ color: '#fff' }}>VAULT</span>
      </div>
      
      <div className="nav-links" style={{ display: 'flex', gap: '1rem' }}>
        <button 
          onClick={() => setActiveTab('vault')}
          className="nav-btn"
          style={{
            padding: '0.5rem 1.5rem',
            borderRadius: '10px',
            border: 'none',
            background: activeTab === 'vault' ? 'rgba(0, 242, 255, 0.1)' : 'transparent',
            color: activeTab === 'vault' ? 'var(--accent-color)' : '#fff',
            cursor: 'pointer',
            fontWeight: '600',
            transition: '0.3s'
          }}
        >
          Knowledge Base
        </button>
        <button 
          onClick={() => setActiveTab('chat')}
          className="nav-btn"
          style={{
            padding: '0.5rem 1.5rem',
            borderRadius: '10px',
            border: 'none',
            background: activeTab === 'chat' ? 'rgba(0, 242, 255, 0.1)' : 'transparent',
            color: activeTab === 'chat' ? 'var(--accent-color)' : '#fff',
            cursor: 'pointer',
            fontWeight: '600',
            transition: '0.3s'
          }}
        >
          Intelligence
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
