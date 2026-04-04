import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Bot, User, Trash2, Cpu, ChevronRight, Zap, ListChecks, Activity, Brain } from 'lucide-react';

const Chat = () => {
    const [input, setInput] = useState('');
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(false);
    const [folders, setFolders] = useState(['All']);
    const [selectedFolder, setSelectedFolder] = useState('All');
    const [mode, setMode] = useState('strict');
    const [lastQuery, setLastQuery] = useState(null);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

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
    }, []);

    useEffect(() => {
        scrollToBottom();
    }, [messages, loading]);

    // Effect for dynamic mode switching
    useEffect(() => {
        if (lastQuery && !loading) {
            handleRequery();
        }
    }, [mode]);

    const handleSend = async () => {
        if (!input.trim() || loading) return;

        const userMessage = { text: input, sender: 'user', timestamp: new Date().toLocaleTimeString() };
        setMessages(prev => [...prev, userMessage]);
        setLastQuery(input);
        setInput('');
        setLoading(true);

        await performQuery(input);
    };

    const handleRequery = async () => {
        if (!lastQuery) return;
        setLoading(true);
        setMessages(prev => {
            const newMessages = [...prev];
            if (newMessages.length > 0 && newMessages[newMessages.length - 1].sender === 'bot') {
                newMessages.pop();
            }
            return newMessages;
        });
        await performQuery(lastQuery);
    };

    const performQuery = async (queryText) => {
        try {
            const response = await fetch('http://127.0.0.1:8001/query', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    question: queryText,
                    category: selectedFolder,
                    mode: mode
                }),
            });
            const data = await response.json();
            
            setMessages(prev => [...prev, { 
                text: data.answer, 
                sender: 'bot', 
                sources: data.sources,
                mode: mode,
                timestamp: new Date().toLocaleTimeString()
            }]);
        } catch (error) {
            setMessages(prev => [...prev, { 
                text: "SYSTEM ERROR: Neural link disrupted. Ensure backend is active.", 
                sender: 'bot',
                isError: true,
                timestamp: new Date().toLocaleTimeString()
            }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="chat-container glass" style={{ 
            maxWidth: '1000px', 
            margin: '0 auto', 
            borderRadius: '24px',
            height: '70vh',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
        }}>
            {/* Control Header */}
            <div style={{ 
                padding: '1.5rem', 
                borderBottom: '1px solid var(--border-glass)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                background: 'rgba(255,255,255,0.02)'
            }}>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Zap size={16} style={{ color: 'var(--accent-primary)' }} />
                        <select 
                            className="input-field" 
                            value={selectedFolder} 
                            onChange={(e) => setSelectedFolder(e.target.value)}
                            style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem', borderRadius: '8px' }}
                        >
                            {folders.map(f => <option key={f} value={f} style={{ background: '#0a0a0f' }}>{f}</option>)}
                        </select>
                    </div>
                    
                    <div style={{ display: 'flex', background: 'rgba(255,255,255,0.03)', borderRadius: '10px', padding: '3px' }}>
                        <button 
                            onClick={() => setMode('strict')}
                            style={{ 
                                padding: '0.4rem 1rem', borderRadius: '8px', border: 'none', fontSize: '0.75rem', cursor: 'pointer',
                                background: mode === 'strict' ? 'var(--accent-gradient)' : 'transparent',
                                color: 'white', transition: '0.3s'
                            }}
                        >STRICT</button>
                        <button 
                            onClick={() => setMode('deep')}
                            style={{ 
                                padding: '0.4rem 1rem', borderRadius: '8px', border: 'none', fontSize: '0.75rem', cursor: 'pointer',
                                background: mode === 'deep' ? 'var(--accent-gradient)' : 'transparent',
                                color: 'white', transition: '0.3s'
                            }}
                        >DEEP</button>
                    </div>
                </div>
                
                <button onClick={() => {setMessages([]); setLastQuery(null)}} className="delete-btn" title="Clear Brain Dump">
                    <Trash2 size={18} />
                </button>
            </div>

            {/* Messages Area */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <AnimatePresence>
                    {messages.length === 0 && !loading && (
                        <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            style={{ textAlign: 'center', marginTop: '15%', opacity: 0.3 }}
                        >
                            <Cpu size={64} style={{ marginBottom: '1rem' }} />
                            <p style={{ fontFamily: 'JetBrains Mono', letterSpacing: '2px' }}>AWAITING COMMAND...</p>
                        </motion.div>
                    )}
                    
                    {messages.map((msg, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 10, x: msg.sender === 'user' ? 20 : -20 }}
                            animate={{ opacity: 1, y: 0, x: 0 }}
                            style={{
                                alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                                maxWidth: '80%',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: msg.sender === 'user' ? 'flex-end' : 'flex-start'
                            }}
                        >
                            <div style={{ 
                                display: 'flex', 
                                alignItems: 'center', 
                                gap: '8px', 
                                marginBottom: '0.5rem',
                                color: 'var(--text-secondary)',
                                fontSize: '0.7rem',
                                fontFamily: 'JetBrains Mono'
                            }}>
                                {msg.sender === 'user' ? <><User size={12} /> {msg.timestamp}</> : <><Bot size={12} style={{ color: 'var(--accent-primary)' }} /> {msg.timestamp} | {msg.mode}</>}
                            </div>
                            
                            <div className="glass" style={{
                                padding: '1.2rem',
                                borderRadius: msg.sender === 'user' ? '20px 20px 4px 20px' : '20px 20px 20px 4px',
                                background: msg.sender === 'user' ? 'rgba(112, 0, 255, 0.1)' : 'rgba(255, 255, 255, 0.03)',
                                border: msg.sender === 'user' ? '1px solid rgba(112, 0, 255, 0.2)' : '1px solid var(--border-glass)',
                                color: msg.isError ? '#ff4d4d' : 'white',
                                lineHeight: '1.6',
                                whiteSpace: 'pre-wrap',
                                fontSize: '1rem',
                                textAlign: 'left'
                            }}>
                                {msg.text}
                                
                                {msg.sources && msg.sources.length > 0 && (
                                    <div style={{ 
                                        marginTop: '1.5rem', 
                                        borderTop: '1px solid rgba(255,255,255,0.05)', 
                                        paddingTop: '1rem',
                                        fontSize: '0.75rem',
                                        color: 'var(--accent-primary)',
                                        fontFamily: 'JetBrains Mono',
                                        textAlign: 'left'
                                    }}>
                                        <div style={{ opacity: 0.7, marginBottom: '0.5rem' }}><ListChecks size={12} style={{ display: 'inline', marginRight: '5px' }} /> VERIFIED SOURCES</div>
                                        {msg.sources.map((s, i) => (
                                            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '4px', opacity: 0.8 }}>
                                                <ChevronRight size={10} /> {s.split(/[\\\/]/).pop()}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    ))}
                    
                    {loading && (
                        <div style={{ alignSelf: 'flex-start', display: 'flex', gap: '1rem', alignItems: 'center' }}>
                            <div className="glass" style={{ padding: '0.8rem 1.5rem', borderRadius: '15px' }}>
                                <div style={{ display: 'flex', gap: '4px' }}>
                                    {[0, 1, 2].map(i => (
                                        <motion.div 
                                            key={i}
                                            animate={{ opacity: [0.3, 1, 0.3] }}
                                            transition={{ repeat: Infinity, duration: 1, delay: i * 0.2 }}
                                            style={{ width: '6px', height: '6px', background: 'var(--accent-primary)', borderRadius: '50%' }}
                                        />
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </AnimatePresence>
                <div ref={messagesEndRef} />
            </div>

            {/* Restore Old Send Button */}
            <div style={{ padding: '1.5rem', borderTop: '1px solid var(--border-glass)', background: 'rgba(255,255,255,0.01)' }}>
                <div style={{ position: 'relative', display: 'flex', gap: '1rem' }}>
                    <input
                        type="text"
                        className="input-field"
                        placeholder="Inquire the vault..."
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                        style={{ flex: 1, padding: '1.2rem 1.5rem' }}
                    />
                    <button 
                        className="btn-primary" 
                        onClick={handleSend}
                        disabled={!input.trim() || loading}
                        style={{ width: '60px', height: '60px', borderRadius: '50%', padding: 0 }}
                    >
                        <Send size={24} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Chat;
