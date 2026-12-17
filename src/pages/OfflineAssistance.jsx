import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Send, Mic, Bot, User } from 'lucide-react';
import { PageTransition } from '../components/common/PageTransition';
import { GlassCard } from '../components/common/GlassCard';
import { PulseLoader } from '../components/common/Loader';
import { useAppStore } from '../store/useAppStore';

const OfflineAssistance = () => {
  const { isOffline } = useAppStore();
  const [messages, setMessages] = useState([
    { id: 1, sender: 'bot', text: 'Hello! I am your Offline Farm Assistant. I have cached data about your farm. How can I help you today?' }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg = { id: Date.now(), sender: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    setTimeout(() => {
      setIsTyping(false);
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        sender: 'bot',
        text: 'Based on cached data, your soil moisture is adequate. No immediate watering is required today.'
      }]);
    }, 1500);
  };

  return (
    <PageTransition>
      <div className="max-w-4xl mx-auto space-y-6 h-[calc(100vh-120px)] flex flex-col">
        <div className="flex items-center justify-between bg-gray-50 dark:bg-black/20 p-4 rounded-2xl border border-gray-200 dark:border-white/10 shrink-0">
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">Offline Assistant</h1>
            <p className="text-sm text-gray-500">Access cached farm data without internet.</p>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-dark-card rounded-full shadow-sm">
            <div className={`w-3 h-3 rounded-full ${isOffline ? 'bg-red-500' : 'bg-green-500'} animate-pulse`} />
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              {isOffline ? 'Offline Mode Active' : 'Online'}
            </span>
          </div>
        </div>

        <GlassCard className="flex-1 flex flex-col overflow-hidden p-0 relative">
          {/* Chat Area */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
            {messages.map((msg) => (
              <motion.div 
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex gap-4 ${msg.sender === 'user' ? 'flex-row-reverse' : ''}`}
              >
                <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                  msg.sender === 'user' ? 'bg-leaf-green text-white' : 'bg-wheat-yellow text-yellow-900'
                }`}>
                  {msg.sender === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
                </div>
                <div className={`px-5 py-3 rounded-2xl max-w-[80%] ${
                  msg.sender === 'user' 
                    ? 'bg-leaf-green text-white rounded-tr-sm' 
                    : 'bg-gray-100 dark:bg-white/10 text-gray-900 dark:text-white rounded-tl-sm'
                }`}>
                  <p>{msg.text}</p>
                </div>
              </motion.div>
            ))}
            {isTyping && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-4">
                <div className="w-10 h-10 rounded-full bg-wheat-yellow text-yellow-900 flex items-center justify-center shrink-0">
                  <Bot className="w-5 h-5" />
                </div>
                <div className="px-5 py-4 rounded-2xl bg-gray-100 dark:bg-white/10 rounded-tl-sm flex items-center">
                  <PulseLoader />
                </div>
              </motion.div>
            )}
          </div>

          {/* Suggestions */}
          <div className="px-6 pb-2 flex gap-2 overflow-x-auto scrollbar-hide">
            {['Check soil moisture', 'Next harvest date?', 'Fertilizer needed?'].map((s, i) => (
              <button 
                key={i}
                onClick={() => setInput(s)}
                className="px-4 py-1.5 bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-full text-sm text-gray-600 dark:text-gray-300 hover:bg-leaf-green/10 transition-colors whitespace-nowrap"
              >
                {s}
              </button>
            ))}
          </div>

          {/* Input Area */}
          <div className="p-4 bg-white dark:bg-black/20 border-t border-gray-100 dark:border-white/5">
            <form onSubmit={handleSend} className="relative flex items-center">
              <button type="button" className="absolute left-4 text-gray-400 hover:text-leaf-green transition-colors">
                <Mic className="w-5 h-5" />
              </button>
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask your farm assistant..."
                className="w-full pl-12 pr-12 py-4 bg-gray-50 dark:bg-black/40 border border-gray-200 dark:border-white/10 rounded-full outline-none focus:border-leaf-green text-gray-900 dark:text-white"
              />
              <button 
                type="submit"
                disabled={!input.trim()}
                className="absolute right-2 w-10 h-10 bg-leaf-green rounded-full flex items-center justify-center text-white hover:bg-light-green transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send className="w-4 h-4 ml-1" />
              </button>
            </form>
          </div>
        </GlassCard>
      </div>
    </PageTransition>
  );
};

export default OfflineAssistance;
