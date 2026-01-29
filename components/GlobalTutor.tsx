import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../store/AppContext';
import { GoogleGenAI } from "@google/genai";
import { Button, Card, Input } from './ui/Common';
import { Bot, X, Send, MessageSquare } from 'lucide-react';

const GlobalTutor = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{role: 'user' | 'model', text: string}[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { assessments, currentPath } = useApp();

  // Determine context based on URL
  const getContext = () => {
    if (currentPath.startsWith('/take/')) {
      const id = currentPath.split('/take/')[1];
      const assessment = assessments.find(a => a.id === id);
      if (assessment) {
        return `The student is currently taking an assessment titled "${assessment.title}". 
        Description: ${assessment.description}.
        Type: ${assessment.type}.
        Questions in this assessment: ${assessment.questions.map(q => q.text).join('; ')}.
        
        IMPORTANT: Do NOT give the direct answers to the questions. Guide them, provide hints, explain concepts, but let them solve it.`;
      }
    }
    return "The student is exploring the dashboard. Answer general educational questions.";
  };

  const handleSend = async () => {
    if (!input.trim()) return;
    
    const userMsg = input;
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setInput('');
    setIsLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const context = getContext();
      
      const chat = ai.chats.create({
        model: 'gemini-3-flash-preview',
        config: {
          systemInstruction: `You are a friendly, encouraging AI tutor for a student. 
          Context: ${context}
          Keep your answers concise (under 50 words unless asked for detail). Be supportive.`,
        },
        history: messages.map(m => ({ role: m.role, parts: [{ text: m.text }] }))
      });

      const result = await chat.sendMessage({ message: userMsg });
      setMessages(prev => [...prev, { role: 'model', text: result.text || "I'm having trouble thinking right now." }]);
    } catch (e) {
      console.error(e);
      setMessages(prev => [...prev, { role: 'model', text: "Sorry, I lost connection to the server." }]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Only show for students
  const { currentUser } = useApp();
  if (currentUser?.role !== 'STUDENT') return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-4">
      {isOpen && (
        <Card className="w-80 h-96 flex flex-col shadow-2xl animate-in slide-in-from-bottom-5 fade-in duration-200 border-indigo-200">
          <div className="p-3 bg-indigo-600 text-white rounded-t-xl flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Bot className="w-5 h-5" />
              <span className="font-semibold text-sm">AI Tutor</span>
            </div>
            <button onClick={() => setIsOpen(false)} className="hover:text-indigo-200">
              <X className="w-4 h-4" />
            </button>
          </div>
          
          <div className="flex-grow overflow-y-auto p-4 space-y-3 bg-slate-50">
            {messages.length === 0 && (
              <p className="text-center text-slate-400 text-xs mt-4">
                👋 Hi! I'm here to help you with your homework. Ask me anything!
              </p>
            )}
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] rounded-lg p-3 text-sm ${
                  m.role === 'user' 
                    ? 'bg-indigo-600 text-white' 
                    : 'bg-white border border-slate-200 text-slate-800 shadow-sm'
                }`}>
                  {m.text}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                 <div className="bg-white border border-slate-200 rounded-lg p-3 text-xs text-slate-500 italic">
                    Thinking...
                 </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-3 bg-white border-t border-slate-200 flex gap-2">
            <Input 
              value={input} 
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSend()}
              placeholder="Ask a question..."
              className="h-9 text-xs"
            />
            <Button size="sm" onClick={handleSend} disabled={isLoading || !input.trim()} className="px-3">
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </Card>
      )}

      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`w-14 h-14 rounded-full shadow-lg flex items-center justify-center transition-all hover:scale-105 ${
          isOpen ? 'bg-slate-700 text-white' : 'bg-indigo-600 text-white'
        }`}
      >
        {isOpen ? <X className="w-6 h-6" /> : <MessageSquare className="w-6 h-6" />}
      </button>
    </div>
  );
};

export default GlobalTutor;