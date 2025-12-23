import React, { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Bot } from 'lucide-react';
import Sidebar from './components/Sidebar';
import Chatbot from './components/Chatbot';
import Tasks from './pages/Tasks';
import Expenses from './pages/Expenses';

function App() {
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const [isMobileChatOpen, setIsMobileChatOpen] = useState(false);

  const handleAIAction = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  return (
    <div className="app-container">
      <Sidebar />
      <div className="main-content">
        <Routes>
          <Route path="/" element={<Navigate to="/tasks" replace />} />
          <Route path="/tasks" element={<Tasks refreshTrigger={refreshTrigger} />} />
          <Route path="/expenses" element={<Expenses refreshTrigger={refreshTrigger} />} />
        </Routes>
      </div>

      {/* Mobile FAB */}
      <button className="fab-ai" onClick={() => setIsMobileChatOpen(true)}>
        <Bot size={24} />
      </button>

      <Chatbot
        onAction={handleAIAction}
        isOpen={isMobileChatOpen}
        onClose={() => setIsMobileChatOpen(false)}
      />
    </div>
  );
}

export default App;
