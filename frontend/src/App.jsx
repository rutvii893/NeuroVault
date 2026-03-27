import React, { useState } from 'react';
import Navbar from './components/Navbar';
import Upload from './components/Upload';
import Chat from './components/Chat';

function App() {
  const [activeTab, setActiveTab] = useState('vault');

  return (
    <div className="app-container" style={{ minHeight: '100vh', paddingBottom: '4rem' }}>
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <main className="content" style={{ marginTop: '1rem' }}>
        {activeTab === 'vault' ? (
          <Upload onUploadSuccess={() => setActiveTab('chat')} />
        ) : (
          <div className="chat-view" style={{ textAlign: 'center', padding: '1rem' }}>
            <h1 className="hero-text" style={{ fontSize: '2.5rem', marginTop: '2rem' }}>Neural Intelligence</h1>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>Query your knowledge via retrieval & generative modes.</p>
            <Chat />
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
