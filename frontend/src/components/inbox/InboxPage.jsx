import { useEffect, useState } from 'react';
import { Search, Filter, ArrowUpDown, Sparkles, Send, Lightbulb, UserCircle, Tag, Clock, ChevronDown, X, MessageCircle, Mail, Phone, Hash } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { api } from '../../services/api';
import { cn, channelConfig, sentimentConfig, priorityConfig, statusConfig, timeAgo, formatTime, getInitials } from '../../utils/helpers';

export default function InboxPage() {
  const { conversations, selectedConversation, messages, loading, fetchConversations, selectConversation, addMessage } = useStore();
  const [filter, setFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => { fetchConversations(); }, []);

  const filtered = conversations.filter(c => {
    if (filter !== 'all' && c.status !== filter) return false;
    if (searchQuery && !c.subject?.toLowerCase().includes(searchQuery.toLowerCase()) && !c.customer?.name?.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="flex h-full">
      {/* Conversation List */}
      <div className="w-80 border-r border-slate-200 flex flex-col bg-white flex-shrink-0">
        {/* Header */}
        <div className="p-4 border-b border-slate-100">
          <h1 className="font-display text-lg font-semibold text-slate-900 mb-3">Inbox</h1>
          <div className="relative mb-3">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition"
            />
          </div>
          <div className="flex gap-1 overflow-x-auto scrollbar-thin">
            {['all', 'open', 'assigned', 'resolved'].map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={cn(
                  'px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition',
                  filter === f ? 'bg-brand-500 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                )}
              >
                {f === 'all' ? 'All' : f.charAt(0).toUpperCase() + f.slice(1)}
                {f === 'all' && ` (${conversations.length})`}
              </button>
            ))}
          </div>
        </div>

        {/* Conversation list */}
        <div className="flex-1 overflow-y-auto scrollbar-thin">
          {loading ? (
            <div className="flex items-center justify-center h-32 text-sm text-slate-400">Loading...</div>
          ) : filtered.length === 0 ? (
            <div className="flex items-center justify-center h-32 text-sm text-slate-400">No conversations found</div>
          ) : (
            filtered.map(conv => (
              <ConversationItem
                key={conv.id}
                conversation={conv}
                isSelected={selectedConversation?.id === conv.id}
                onClick={() => selectConversation(conv.id)}
              />
            ))
          )}
        </div>
      </div>

      {/* Message Thread */}
      {selectedConversation ? (
        <>
          <MessageThread
            conversation={selectedConversation}
            messages={messages}
            onNewMessage={addMessage}
          />
          <CustomerPanel conversation={selectedConversation} />
        </>
      ) : (
        <div className="flex-1 flex items-center justify-center bg-slate-50">
          <div className="text-center">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4">
              <MessageCircle className="w-8 h-8 text-slate-300" />
            </div>
            <p className="text-slate-500 font-medium">Select a conversation</p>
            <p className="text-sm text-slate-400 mt-1">Choose from the list to view messages</p>
          </div>
        </div>
      )}
    </div>
  );
}

function ConversationItem({ conversation, isSelected, onClick }) {
  const channel = channelConfig[conversation.channel];
  const sentiment = sentimentConfig[conversation.sentiment_label || 'neutral'];
  const priority = priorityConfig[conversation.priority];

  return (
    <div
      onClick={onClick}
      className={cn(
        'px-4 py-3 border-b border-slate-50 cursor-pointer transition-colors',
        isSelected ? 'bg-brand-50 border-l-2 border-l-brand-500' : 'hover:bg-slate-50'
      )}
    >
      <div className="flex items-start gap-3">
        {/* Avatar */}
        <div className={cn('w-9 h-9 rounded-full flex items-center justify-center text-xs font-medium flex-shrink-0', channel.color)}>
          {getInitials(conversation.customer?.name)}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-medium text-slate-900 truncate">{conversation.customer?.name || 'Unknown'}</span>
            <span className="text-xs text-slate-400 flex-shrink-0">{timeAgo(conversation.updated_at)}</span>
          </div>
          <p className="text-xs text-slate-500 truncate mt-0.5">{conversation.subject}</p>
          <div className="flex items-center gap-1.5 mt-1.5">
            <span className={cn('px-1.5 py-0.5 rounded text-[10px] font-medium', channel.color)}>{channel.label}</span>
            <span className={cn('px-1.5 py-0.5 rounded text-[10px] font-medium', sentiment.color)}>{sentiment.emoji}</span>
            <span className={cn('px-1.5 py-0.5 rounded text-[10px] font-medium', priority.color)}>{priority.label}</span>
            {conversation.status === 'open' && <span className="w-2 h-2 rounded-full bg-yellow-400 animate-pulse-dot" />}
          </div>
        </div>
      </div>
    </div>
  );
}

function MessageThread({ conversation, messages, onNewMessage }) {
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState('');
  const [loadingSuggestion, setLoadingSuggestion] = useState(false);

  const handleSend = async () => {
    if (!input.trim() || sending) return;
    setSending(true);
    try {
      const msg = await api.sendMessage({
        conversation_id: conversation.id,
        sender_type: 'agent',
        sender_id: 'a1000000-0000-0000-0000-000000000001',
        sender_name: 'Sandeep K',
        content: input,
        channel: conversation.channel,
      });
      onNewMessage(msg);
      setInput('');
      setAiSuggestion('');
    } catch (err) {
      console.error(err);
    }
    setSending(false);
  };

  const handleAiSuggest = async () => {
    setLoadingSuggestion(true);
    try {
      const { suggestion } = await api.getAiSuggestion(conversation.id);
      setAiSuggestion(suggestion);
    } catch (err) {
      console.error(err);
    }
    setLoadingSuggestion(false);
  };

  const handleRoute = async () => {
    try {
      const result = await api.routeConversation(conversation.id);
      alert(`Routed to ${result.agent_name}\nReason: ${result.reason}\nPriority: ${result.priority}`);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-white min-w-0">
      {/* Thread header */}
      <div className="px-5 py-3 border-b border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-3 min-w-0">
          <div className={cn('w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium', channelConfig[conversation.channel].color)}>
            {getInitials(conversation.customer?.name)}
          </div>
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-slate-900 truncate">{conversation.customer?.name}</h2>
            <p className="text-xs text-slate-400 truncate">{conversation.subject}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handleRoute} className="px-3 py-1.5 rounded-lg text-xs font-medium bg-violet-50 text-violet-700 hover:bg-violet-100 transition flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" /> AI Route
          </button>
          <span className={cn('px-2 py-1 rounded-md text-xs font-medium', statusConfig[conversation.status].color)}>
            {statusConfig[conversation.status].label}
          </span>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4 scrollbar-thin">
        {messages.map((msg, i) => (
          <MessageBubble key={msg.id || i} message={msg} />
        ))}
      </div>

      {/* AI Suggestion */}
      {aiSuggestion && (
        <div className="mx-5 mb-2 p-3 rounded-lg bg-violet-50 border border-violet-100 animate-slide-up">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-medium text-violet-700 flex items-center gap-1"><Lightbulb className="w-3.5 h-3.5" /> AI suggestion</span>
            <button onClick={() => setAiSuggestion('')} className="text-violet-400 hover:text-violet-600"><X className="w-3.5 h-3.5" /></button>
          </div>
          <p className="text-sm text-violet-900">{aiSuggestion}</p>
          <button
            onClick={() => { setInput(aiSuggestion); setAiSuggestion(''); }}
            className="mt-2 px-3 py-1 rounded text-xs font-medium bg-violet-600 text-white hover:bg-violet-700 transition"
          >
            Use this response
          </button>
        </div>
      )}

      {/* Input */}
      <div className="px-5 py-3 border-t border-slate-100">
        <div className="flex items-end gap-2">
          <button
            onClick={handleAiSuggest}
            disabled={loadingSuggestion}
            className="p-2 rounded-lg text-violet-500 hover:bg-violet-50 transition flex-shrink-0 disabled:opacity-50"
            title="AI Copilot"
          >
            <Sparkles className="w-5 h-5" />
          </button>
          <div className="flex-1 relative">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
              placeholder="Type a message... (Enter to send)"
              rows={1}
              className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 resize-none transition"
            />
          </div>
          <button
            onClick={handleSend}
            disabled={!input.trim() || sending}
            className="p-2.5 rounded-xl bg-brand-500 text-white hover:bg-brand-600 transition disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

function MessageBubble({ message }) {
  const isCustomer = message.sender_type === 'customer';
  const isBot = message.sender_type === 'bot';

  return (
    <div className={cn('flex gap-3 animate-fade-in', isCustomer ? 'justify-start' : 'justify-end')}>
      {isCustomer && (
        <div className="w-7 h-7 rounded-full bg-slate-200 flex items-center justify-center text-[10px] font-medium text-slate-600 flex-shrink-0 mt-1">
          {getInitials(message.sender_name)}
        </div>
      )}
      <div className={cn('max-w-[70%] rounded-2xl px-4 py-2.5', isCustomer ? 'bg-slate-100 text-slate-900 rounded-tl-md' : isBot ? 'bg-violet-50 text-violet-900 rounded-tr-md border border-violet-100' : 'bg-brand-500 text-white rounded-tr-md')}>
        <div className="flex items-center gap-2 mb-0.5">
          <span className="text-xs font-medium opacity-80">{message.sender_name}</span>
          {isBot && <span className="text-[10px] px-1.5 py-0.5 rounded bg-violet-200 text-violet-700 font-medium">AI</span>}
        </div>
        <p className="text-sm whitespace-pre-wrap leading-relaxed">{message.content}</p>
        <span className="text-[10px] opacity-50 mt-1 block">{formatTime(message.created_at)}</span>
      </div>
      {!isCustomer && (
        <div className={cn('w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-medium flex-shrink-0 mt-1', isBot ? 'bg-violet-200 text-violet-700' : 'bg-brand-100 text-brand-700')}>
          {isBot ? 'AI' : getInitials(message.sender_name)}
        </div>
      )}
    </div>
  );
}

function CustomerPanel({ conversation }) {
  const customer = conversation.customer;
  if (!customer) return null;

  const sentiment = sentimentConfig[conversation.sentiment_label || 'neutral'];

  return (
    <div className="w-72 border-l border-slate-200 bg-white flex-shrink-0 overflow-y-auto scrollbar-thin">
      <div className="p-4 border-b border-slate-100">
        <h3 className="font-display text-xs font-medium text-slate-400 uppercase tracking-wider mb-3">Customer 360</h3>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-cyan-400 to-brand-500 flex items-center justify-center text-sm font-semibold text-white">
            {getInitials(customer.name)}
          </div>
          <div>
            <p className="font-medium text-sm text-slate-900">{customer.name}</p>
            <p className="text-xs text-slate-400">{customer.email}</p>
          </div>
        </div>

        {/* Contact details */}
        <div className="space-y-2 text-xs">
          <div className="flex items-center gap-2 text-slate-500">
            <Mail className="w-3.5 h-3.5" />
            <span>{customer.email}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-500">
            <Phone className="w-3.5 h-3.5" />
            <span>{customer.phone || 'Not provided'}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-500">
            <Clock className="w-3.5 h-3.5" />
            <span>First seen: {new Date(customer.first_seen_at).toLocaleDateString('en-IN')}</span>
          </div>
        </div>
      </div>

      {/* Tags */}
      {customer.tags?.length > 0 && (
        <div className="p-4 border-b border-slate-100">
          <h4 className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-2">Tags</h4>
          <div className="flex flex-wrap gap-1.5">
            {customer.tags.map(tag => (
              <span key={tag} className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-xs">{tag}</span>
            ))}
          </div>
        </div>
      )}

      {/* Conversation context */}
      <div className="p-4 border-b border-slate-100">
        <h4 className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-2">Current conversation</h4>
        <div className="space-y-2 text-xs">
          <div className="flex justify-between">
            <span className="text-slate-500">Channel</span>
            <span className={cn('px-1.5 py-0.5 rounded font-medium', channelConfig[conversation.channel].color)}>
              {channelConfig[conversation.channel].label}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Sentiment</span>
            <span className={cn('px-1.5 py-0.5 rounded font-medium', sentiment.color)}>
              {sentiment.emoji} {sentiment.label}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Category</span>
            <span className="font-medium text-slate-700 capitalize">{conversation.ai_category || 'General'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Agent</span>
            <span className="font-medium text-slate-700">{conversation.agent?.name || 'Unassigned'}</span>
          </div>
        </div>
      </div>

      {/* Sentiment score visual */}
      <div className="p-4">
        <h4 className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-2">Sentiment score</h4>
        <div className="relative h-2 bg-slate-100 rounded-full overflow-hidden">
          <div
            className={cn('absolute top-0 h-full rounded-full transition-all duration-500',
              conversation.sentiment_score > 0.2 ? 'bg-emerald-500' : conversation.sentiment_score < -0.2 ? 'bg-red-500' : 'bg-amber-400'
            )}
            style={{ left: '50%', width: `${Math.abs(conversation.sentiment_score || 0) * 50}%`, transform: conversation.sentiment_score < 0 ? 'translateX(-100%)' : 'none' }}
          />
          <div className="absolute top-0 left-1/2 w-0.5 h-full bg-slate-300" />
        </div>
        <div className="flex justify-between text-[10px] text-slate-400 mt-1">
          <span>Negative</span>
          <span>{(conversation.sentiment_score || 0).toFixed(2)}</span>
          <span>Positive</span>
        </div>
      </div>
    </div>
  );
}
