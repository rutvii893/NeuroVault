import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './components/Navbar';
import Upload from './components/Upload';
import Chat from './components/Chat';
import NeuralCore from './components/NeuralCore';

function App() {
  const [activeTab, setActiveTab] = useState('vault');

  return (
    <div className="app-container" style={{ minHeight: '100vh', paddingBottom: '2rem' }}>
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />

      <main className="content" style={{ marginTop: '2rem', padding: '0 2rem' }}>
        <AnimatePresence mode="wait">
          {activeTab === 'vault' ? (
            <motion.div
              key="vault"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
            >
              <Upload onUploadSuccess={() => setActiveTab('chat')} />
            </motion.div>
          ) : (
            <motion.div
              key="chat"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              transition={{ duration: 0.4 }}
              className="chat-view"
              style={{ textAlign: 'center', maxWidth: '1000px', margin: '0 auto' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1.5rem', marginBottom: '1rem' }}>
                <h1 className="hero-text" style={{ fontSize: '3rem' }}>Neural Intelligence</h1>
                <NeuralCore size="60px" />
              </div>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '3rem', fontSize: '1.1rem' }}>Query your knowledge via retrieval & deep insight modes.</p>
              <Chat />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

export default App;
