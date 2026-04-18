import { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Minimize2, Zap } from 'lucide-react';
import { api } from '../../services/api';
import { cn, formatTime } from '../../utils/helpers';

export default function ChatWidgetDemo() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-brand-900 flex items-center justify-center p-8">
      <div className="max-w-2xl text-center mb-8 absolute top-8">
        <h1 className="font-display text-3xl font-semibold text-white mb-2">SandyCX Chat Widget</h1>
        <p className="text-slate-400">This is how the embeddable chat widget appears on your customer's website. Try sending a message — the AI bot will respond in real-time.</p>
      </div>
      <ChatWidget />
    </div>
  );
}

function ChatWidget() {
  const [isOpen, setIsOpen] = useState(true);
  const [messages, setMessages] = useState([
    { id: 'welcome', sender_type: 'bot', sender_name: 'SandyCX Bot', content: "Hello! Welcome to InsurancePe. I'm your AI assistant. How can I help you today?\n\nI can assist with:\n• Insurance claims\n• Policy renewals\n• Salvage vehicle inquiries\n• Life insurance plans", created_at: new Date().toISOString() },
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [session, setSession] = useState(null);
  const [showPreChat, setShowPreChat] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const startChat = async () => {
    if (!name.trim()) return;
    try {
      const data = await api.initChat({ customerName: name, customerEmail: email });
      setSession(data);
      setShowPreChat(false);
    } catch {
      // Fallback for demo without backend
      setSession({ customerId: 'demo', conversationId: 'demo-' + Date.now() });
      setShowPreChat(false);
    }
  };

  const sendMessage = async () => {
    if (!input.trim() || sending) return;
    const userMsg = {
      id: Date.now().toString(),
      sender_type: 'customer',
      sender_name: name || 'You',
      content: input,
      created_at: new Date().toISOString(),
    };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setSending(true);

    try {
      const result = await api.sendWidgetMessage({
        conversation_id: session.conversationId,
        customer_id: session.customerId,
        customer_name: name,
        content: userMsg.content,
      });
      setMessages(prev => [...prev, result.botMessage]);
    } catch {
      // Fallback mock response
      const mockResponses = [
        "Thank you for your message! Let me look into that for you. Could you provide your policy number so I can pull up your account details?",
        "I understand your concern. Our team is here to help. For claims, you can submit documents through our portal or I can connect you with a specialist.",
        "Great question! InsurancePe's salvage program is unique — we hold the world's first patent on insurance salvage processing. Would you like to know more about dealer registration?",
      ];
      setTimeout(() => {
        setMessages(prev => [...prev, {
          id: (Date.now() + 1).toString(),
          sender_type: 'bot',
          sender_name: 'SandyCX Bot',
          content: mockResponses[Math.floor(Math.random() * mockResponses.length)],
          created_at: new Date().toISOString(),
        }]);
        setSending(false);
      }, 1200);
      return;
    }
    setSending(false);
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-brand-500 text-white shadow-lg hover:bg-brand-600 transition-all hover:scale-105 flex items-center justify-center"
      >
        <MessageCircle className="w-6 h-6" />
      </button>
    );
  }

  return (
    <div className="w-[380px] h-[580px] rounded-2xl shadow-2xl bg-white flex flex-col overflow-hidden border border-slate-200 animate-slide-up">
      {/* Header */}
      <div className="bg-gradient-to-r from-brand-800 to-brand-600 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center">
            <Zap className="w-5 h-5 text-cyan-300" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">InsurancePe</h3>
            <p className="text-xs text-white/70 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse-dot" />
              Online — replies instantly
            </p>
          </div>
        </div>
        <button onClick={() => setIsOpen(false)} className="text-white/60 hover:text-white transition">
          <Minimize2 className="w-4 h-4" />
        </button>
      </div>

      {showPreChat ? (
        /* Pre-chat form */
        <div className="flex-1 flex flex-col items-center justify-center px-8">
          <div className="w-16 h-16 rounded-2xl bg-brand-50 flex items-center justify-center mb-4">
            <MessageCircle className="w-8 h-8 text-brand-500" />
          </div>
          <h3 className="font-display text-lg font-semibold text-slate-900 mb-1">Start a conversation</h3>
          <p className="text-sm text-slate-500 text-center mb-6">We typically reply within a minute</p>
          <div className="w-full space-y-3">
            <input
              type="text"
              placeholder="Your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            />
            <input
              type="email"
              placeholder="Email (optional)"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            />
            <button
              onClick={startChat}
              disabled={!name.trim()}
              className="w-full py-2.5 rounded-xl bg-brand-500 text-white text-sm font-medium hover:bg-brand-600 transition disabled:opacity-50"
            >
              Start chatting
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 scrollbar-thin bg-slate-50">
            {messages.map((msg) => (
              <div key={msg.id} className={cn('flex gap-2 animate-fade-in', msg.sender_type === 'customer' ? 'justify-end' : 'justify-start')}>
                {msg.sender_type !== 'customer' && (
                  <div className="w-7 h-7 rounded-full bg-brand-100 flex items-center justify-center flex-shrink-0 mt-1">
                    <Zap className="w-3.5 h-3.5 text-brand-600" />
                  </div>
                )}
                <div className={cn(
                  'max-w-[80%] rounded-2xl px-3.5 py-2.5 text-sm',
                  msg.sender_type === 'customer'
                    ? 'bg-brand-500 text-white rounded-tr-md'
                    : 'bg-white text-slate-900 rounded-tl-md border border-slate-100 shadow-sm'
                )}>
                  <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                  <span className={cn('text-[10px] mt-1 block', msg.sender_type === 'customer' ? 'text-white/50' : 'text-slate-400')}>
                    {formatTime(msg.created_at)}
                  </span>
                </div>
              </div>
            ))}
            {sending && (
              <div className="flex gap-2 items-center animate-fade-in">
                <div className="w-7 h-7 rounded-full bg-brand-100 flex items-center justify-center flex-shrink-0">
                  <Zap className="w-3.5 h-3.5 text-brand-600" />
                </div>
                <div className="bg-white rounded-2xl rounded-tl-md px-4 py-3 border border-slate-100 shadow-sm">
                  <div className="flex gap-1">
                    <span className="w-2 h-2 bg-slate-300 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-2 h-2 bg-slate-300 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-2 h-2 bg-slate-300 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick replies */}
          <div className="px-3 py-2 flex gap-2 overflow-x-auto scrollbar-thin bg-slate-50">
            {['File a claim', 'Policy renewal', 'Salvage inquiry', 'Life insurance'].map(q => (
              <button
                key={q}
                onClick={() => { setInput(q); }}
                className="px-3 py-1.5 rounded-full bg-white border border-slate-200 text-xs text-slate-600 hover:bg-slate-100 transition whitespace-nowrap flex-shrink-0"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input */}
          <div className="px-3 py-3 border-t border-slate-100 bg-white">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') sendMessage(); }}
                placeholder="Type your message..."
                className="flex-1 px-4 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              />
              <button
                onClick={sendMessage}
                disabled={!input.trim() || sending}
                className="p-2.5 rounded-xl bg-brand-500 text-white hover:bg-brand-600 transition disabled:opacity-50 flex-shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
            <p className="text-center text-[10px] text-slate-400 mt-2">Powered by SandyCX</p>
          </div>
        </>
      )}
    </div>
  );
}
