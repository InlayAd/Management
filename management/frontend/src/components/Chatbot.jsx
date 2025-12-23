import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, Loader, X } from 'lucide-react';
import '../styles/global.css';
import { API_BASE_URL } from '../utils/config';

const Chatbot = ({ onAction, isOpen, onClose }) => {
    const [messages, setMessages] = useState([
        { sender: 'bot', text: 'Hi! I can help you manage your tasks and expenses. Just tell me what happened!' }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(scrollToBottom, [messages]);

    const handleSend = async () => {
        if (!input.trim()) return;

        const userText = input;
        setMessages(prev => [...prev, { sender: 'user', text: userText }]);
        setInput('');
        setLoading(true);

        try {
            const response = await fetch(`${API_BASE_URL}/ai/prompt`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    prompt: userText,
                    history: messages
                })
            });

            if (!response.ok) {
                const errData = await response.json();
                throw new Error(errData.statusText || 'AI Backend Error');
            }

            const data = await response.json();

            if (data.action === 'REQUEST_INFO') {
                setMessages(prev => [...prev, { sender: 'bot', text: data.missingInfoQuestion || 'Could you provide more details?' }]);
            } else if (data.action === 'ERROR') {
                setMessages(prev => [...prev, { sender: 'bot', text: 'Sorry, I encountered an error: ' + data.message }]);
            } else {
                setMessages(prev => [...prev, { sender: 'bot', text: data.confirmationMessage || 'Done!' }]);

                if (data.action === 'CREATE_TASK') {
                    await handleCreateTask(data.data);
                } else if (data.action === 'CREATE_TRANSACTION') {
                    await handleCreateTransaction(data.data);
                } else if (data.action === 'MARK_TASK_DONE') {
                    await handleMarkTaskDone(data.data);
                }

                if (onAction) onAction();
            }

        } catch (err) {
            setMessages(prev => [...prev, { sender: 'bot', text: `Sorry, something went wrong: ${err.message}` }]);
            console.error("AI Error:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateTask = async (taskData) => {
        try {
            await fetch(`${API_BASE_URL}/tasks`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(taskData)
            });
        } catch (e) {
            console.error("Failed to create task", e);
        }
    };

    const handleCreateTransaction = async (txnData) => {
        try {
            await fetch(`${API_BASE_URL}/expenses`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(txnData)
            });
        } catch (e) {
            console.error("Failed to create transaction", e);
        }
    };

    const handleMarkTaskDone = async (taskData) => {
        try {
            const res = await fetch(`${API_BASE_URL}/tasks`);
            const tasks = await res.json();
            const target = tasks.find(t =>
                t.title.toLowerCase().includes(taskData.title.toLowerCase()) && !t.completed
            );

            if (target) {
                await fetch(`${API_BASE_URL}/tasks/${target._id}`, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ completed: true })
                });
            } else {
                setMessages(prev => [...prev, { sender: 'bot', text: `I couldn't find an open task named "${taskData.title}".` }]);
            }
        } catch (e) {
            console.error("Failed to mark task done", e);
        }
    };

    return (
        <div className={`chatbot-container glass-panel ${isOpen ? 'open' : ''}`} style={{ border: 'none', borderRadius: 0 }}>
            <div style={{ padding: '1rem', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Bot size={20} color="var(--primary)" />
                    <h3 style={{ margin: 0, fontSize: '1rem' }}>Assistant</h3>
                </div>
                {/* Mobile Close Button */}
                <button
                    onClick={onClose}
                    className="btn btn-icon"
                    style={{
                        display: 'none', // Hidden on desktop by default
                        '@media (max-width: 768px)': { display: 'flex' } // Inline styles don't support media queries directly in React easily without CSS-in-JS or external CSS class
                    }}
                >
                    {/* Actually, let's just use a class and control visibility in CSS or just always show it if onClose is passed? 
                       Better: show it only if we are in mobile mode. 
                       But simpler: Just add a class 'mobile-close-btn' and style it in global.css to be hidden on desktop.
                    */}
                    <X size={20} />
                </button>
                <div className="mobile-close-btn" onClick={onClose} style={{ cursor: 'pointer' }}>
                    <X size={20} />
                </div>
            </div>

            <div style={{ flex: 1, padding: '1rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {messages.map((msg, idx) => (
                    <div key={idx} style={{
                        alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                        maxWidth: '85%',
                        padding: '0.75rem',
                        borderRadius: '12px',
                        background: msg.sender === 'user' ? 'var(--primary)' : 'rgba(255,255,255,0.05)',
                        borderTopRightRadius: msg.sender === 'user' ? 0 : '12px',
                        borderTopLeftRadius: msg.sender === 'bot' ? 0 : '12px',
                        fontSize: '0.9rem',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                    }}>
                        {msg.text}
                    </div>
                ))}
                {loading && (
                    <div style={{ alignSelf: 'flex-start', padding: '0.5rem' }}>
                        <Loader size={16} className="spin" color="var(--text-muted)" />
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            <div style={{ padding: '1rem', borderTop: '1px solid var(--border)', display: 'flex', gap: '0.5rem' }}>
                <input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                    placeholder="Type here..."
                    style={{ background: 'rgba(0,0,0,0.2)', border: 'none' }}
                />
                <button className="btn btn-primary" onClick={handleSend} style={{ padding: '0.75rem' }}>
                    <Send size={18} />
                </button>
            </div>
        </div>
    );
};

export default Chatbot;
